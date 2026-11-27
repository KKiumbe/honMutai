import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { classify } from "@/lib/classify";
import { normalizePhone } from "@/lib/sikika";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { CATEGORIES, WARDS } from "@/lib/site";

export async function POST(req: NextRequest) {
  const f = await req.json().catch(() => ({}));
  if (f.website) return NextResponse.json({ ok: true }); // honeypot
  if (!rateLimit(`fb:${clientIp(req.headers)}`)) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });

  const body = String(f.message ?? "").trim();
  if (body.length < 5 || body.length > 3000) return NextResponse.json({ error: "Please write a message between 5 and 3000 characters." }, { status: 400 });

  const auto = classify(body);
  const ward = WARDS.includes(f.ward) ? f.ward : auto.ward;
  const category = CATEGORIES.includes(f.category) ? f.category : auto.category;
  const phone = f.phone ? normalizePhone(String(f.phone)).slice(0, 15) : null;

  const m = await db.message.create({
    data: {
      channel: "web", body,
      name: String(f.name ?? "").trim().slice(0, 100) || null,
      phone, email: String(f.email ?? "").trim().slice(0, 150) || null,
      ward, category, sentiment: auto.sentiment,
    },
  });
  return NextResponse.json({ ok: true, ref: m.id.slice(-6).toUpperCase() });
}

import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { WARDS } from "@/lib/site";

export async function POST(req: NextRequest) {
  const { pollId, optionId, ward } = await req.json().catch(() => ({}));
  const ip = clientIp(req.headers);
  if (!rateLimit(`vote:${ip}`, 10)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const poll = await db.poll.findFirst({ where: { id: String(pollId), active: true }, include: { options: true } });
  if (!poll || !poll.options.some((o) => o.id === optionId)) return NextResponse.json({ error: "Poll not open" }, { status: 400 });

  const voterKey = "web:" + createHash("sha256").update(ip + (req.headers.get("user-agent") ?? "") + poll.id).digest("hex").slice(0, 32);
  try {
    await db.vote.create({ data: { pollId: poll.id, optionId, channel: "web", voterKey, ward: WARDS.includes(ward) ? ward : null } });
  } catch {
    return NextResponse.json({ error: "You have already voted in this poll." }, { status: 409 });
  }
  const counts = await db.vote.groupBy({ by: ["optionId"], where: { pollId: poll.id }, _count: true });
  return NextResponse.json({ ok: true, counts: Object.fromEntries(counts.map((c) => [c.optionId, c._count])) });
}

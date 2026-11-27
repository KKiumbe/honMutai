import { NextRequest, NextResponse } from "next/server";
import { parseInbound } from "@/lib/sikika";
import { handleInbound } from "@/lib/bot";
import { safeEqual } from "@/lib/session";

export const runtime = "nodejs";

function authorized(req: NextRequest) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) return false;
  const given =
    req.headers.get("x-webhook-token") ??
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    req.nextUrl.searchParams.get("token") ?? "";
  return safeEqual(given, secret);
}

// Meta-style verification handshake (hub.challenge), in case Sikika uses it.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const secret = process.env.WEBHOOK_SECRET ?? "";
  if (p.get("hub.mode") === "subscribe" && secret && safeEqual(p.get("hub.verify_token") ?? "", secret)) {
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return NextResponse.json({ ok: true, service: "whatsapp-webhook" });
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const payload = await req.json().catch(() => null);
  if (!payload) return NextResponse.json({ error: "invalid json" }, { status: 400 });

  const messages = parseInbound(payload);
  for (const m of messages) {
    try {
      await handleInbound(m, payload);
    } catch (e) {
      console.error("[whatsapp-webhook] failed to handle message", e);
    }
  }
  return NextResponse.json({ ok: true, received: messages.length });
}

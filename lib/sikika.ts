/**
 * Sikika (voice.sikika-ke.co.ke) WhatsApp adapter.
 *
 * Sikika's "Connected app" mode forwards every inbound WhatsApp message to our webhook
 * (/api/webhooks/whatsapp) and lets us send replies through its API. The exact public
 * payload/endpoint spec was not available when this was written, so:
 *  - parseInbound() accepts Meta WhatsApp Cloud API format (which Sikika's number ID
 *    suggests it wraps) as well as flat {from, name, text|body|message, id} payloads.
 *  - sendText() POSTs to SIKIKA_API_BASE + SIKIKA_SEND_PATH with a Bearer key.
 * Adjust these two functions once Sikika confirms their spec.
 */

export type InboundMessage = { externalId?: string; from: string; name?: string; text: string; timestamp?: Date };

export function normalizePhone(p: string): string {
  let d = String(p).replace(/[^\d]/g, "");
  if (d.startsWith("0") && d.length === 10) d = "254" + d.slice(1);
  if (d.length === 9 && (d.startsWith("7") || d.startsWith("1"))) d = "254" + d;
  return d;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

export function parseInbound(payload: AnyObj): InboundMessage[] {
  const out: InboundMessage[] = [];

  // 1) Meta WhatsApp Cloud API: entry[].changes[].value.messages[]
  if (Array.isArray(payload?.entry)) {
    for (const entry of payload.entry) {
      for (const change of entry?.changes ?? []) {
        const v = change?.value ?? {};
        const names: Record<string, string> = {};
        for (const c of v.contacts ?? []) names[c.wa_id] = c?.profile?.name;
        for (const m of v.messages ?? []) {
          const text =
            m?.text?.body ?? m?.button?.text ?? m?.interactive?.button_reply?.title ??
            m?.interactive?.list_reply?.title ?? m?.image?.caption ?? (m?.type ? `[${m.type} message]` : "");
          if (m?.from && text) out.push({ externalId: m.id, from: normalizePhone(m.from), name: names[m.from], text, timestamp: m.timestamp ? new Date(Number(m.timestamp) * 1000) : undefined });
        }
      }
    }
    return out;
  }

  // 2) Flat / wrapped formats: {data:{...}} or {messages:[...]} or a single object
  const list: AnyObj[] = Array.isArray(payload?.messages) ? payload.messages : [payload?.data ?? payload?.message ?? payload];
  for (const m of list) {
    if (!m || typeof m !== "object") continue;
    const from = m.from ?? m.phone ?? m.sender ?? m.wa_id ?? m.msisdn ?? m.contact?.phone;
    const text = m.text?.body ?? m.text ?? m.body ?? m.message ?? m.content ?? m.caption;
    if (from && typeof text === "string" && text.trim()) {
      out.push({ externalId: m.id ?? m.message_id ?? m.messageId, from: normalizePhone(from), name: m.name ?? m.profile_name ?? m.contact?.name, text: text.trim() });
    }
  }
  return out;
}

export function isConfigured(): boolean {
  return Boolean(process.env.SIKIKA_API_BASE && process.env.SIKIKA_SEND_PATH && process.env.SIKIKA_API_KEY);
}

export async function sendText(to: string, body: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!isConfigured()) return { ok: false, error: "Sikika API not configured (SIKIKA_API_KEY missing)" };
  const url = process.env.SIKIKA_API_BASE!.replace(/\/$/, "") + process.env.SIKIKA_SEND_PATH;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.SIKIKA_API_KEY}` },
      body: JSON.stringify({ messaging_product: "whatsapp", to: normalizePhone(to), type: "text", text: { body } }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${JSON.stringify(data).slice(0, 300)}` };
    return { ok: true, id: data?.messages?.[0]?.id ?? data?.id };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

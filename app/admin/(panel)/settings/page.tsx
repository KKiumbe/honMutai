import { headers } from "next/headers";
import { isConfigured } from "@/lib/sikika";
import { site } from "@/lib/site";

export default async function Settings() {
  const h = await headers();
  const base = process.env.PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const row = (k: string, v: React.ReactNode) => <tr><th style={{ width: 260 }}>{k}</th><td>{v}</td></tr>;
  return (
    <>
      <h1>Settings & integration</h1>
      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Sikika WhatsApp (voice.sikika-ke.co.ke)</h3>
        <p className="muted">In Sikika, open <b>WhatsApp → Connected app</b>, choose <i>&ldquo;Connected app does everything&rdquo;</i>, and set the webhook below. Sikika must send the webhook secret in the <code>X-Webhook-Token</code> header.</p>
        <table className="tbl">
          <tbody>
            {row("Webhook URL", <code>{base}/api/webhooks/whatsapp</code>)}
            {row("Webhook secret", process.env.WEBHOOK_SECRET ? "Set (WEBHOOK_SECRET in .env)" : <b style={{ color: "var(--red)" }}>Not set</b>)}
            {row("Send API", isConfigured() ? <code>{process.env.SIKIKA_API_BASE}{process.env.SIKIKA_SEND_PATH}</code> : <b style={{ color: "var(--red)" }}>Not configured. Set SIKIKA_API_KEY in .env</b>)}
            {row("Public WhatsApp number", site.whatsapp ? `+${site.whatsapp}` : <b style={{ color: "var(--red)" }}>Not set (NEXT_PUBLIC_WHATSAPP_NUMBER)</b>)}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>WhatsApp bot commands</h3>
        <table className="tbl"><tbody>
          {row("Hi / Habari / Menu", "Welcome menu")}
          {row("1", "Prompt to share an issue (asks for ward)")}
          {row("2 or POLL", "Shows the active opinion poll")}
          {row("P1, P2 …", "Casts a poll vote (one per phone number)")}
          {row("3 or EVENTS", "Recent engagements")}
          {row("Anything else", "Saved to the inbox, auto-tagged by topic, ward and sentiment, then acknowledged")}
        </tbody></table>
      </div>
    </>
  );
}

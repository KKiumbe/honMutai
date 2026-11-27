import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isConfigured } from "@/lib/sikika";
import { CATEGORIES, STATUSES, WARDS } from "@/lib/site";
import { sendReply, updateMessage } from "../../../actions";

export default async function MessageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await db.message.findUnique({ where: { id }, include: { contact: true } });
  if (!m) notFound();
  const thread = m.contactId ? await db.message.findMany({ where: { contactId: m.contactId }, orderBy: { createdAt: "asc" }, take: 200 }) : [m];
  const windowOpen = m.contact?.lastInAt && Date.now() - m.contact.lastInAt.getTime() < 24 * 3600_000;

  return (
    <>
      <p><Link href="/admin/inbox">← Inbox</Link></p>
      <h1>{m.channel === "whatsapp" ? "🟢" : "🌐"} {m.name || m.phone || "Anonymous"}</h1>
      <p className="muted">
        {m.phone && <>📞 {m.phone} · </>}{m.email && <>✉️ {m.email} · </>}{m.ward ?? "Ward unknown"} · {m.channel} · {m.createdAt.toLocaleString("en-KE")}
      </p>
      <div className="grid" style={{ gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
        <div className="card">
          <div className="thread">
            {thread.map((t) => (
              <div key={t.id} className={`bubble ${t.direction === "out" ? "out" : ""}`} style={t.id === m.id ? { outline: "2px solid var(--gold)" } : {}}>
                {t.body}
                <small>{t.createdAt.toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{t.direction === "out" && ` · ${t.status}`}{t.status === "failed" && t.adminNote ? ` — ${t.adminNote}` : ""}</small>
              </div>
            ))}
          </div>
          {m.channel === "whatsapp" && m.contact && (
            <form action={sendReply} className="form">
              <input type="hidden" name="id" value={m.id} />
              <textarea name="body" required placeholder="Reply on WhatsApp…" style={{ minHeight: 90 }} />
              {!windowOpen && <div className="alert err" style={{ fontWeight: 500 }}>The 24-hour WhatsApp window has closed. Free-text replies may be rejected; send an approved template from Sikika instead.</div>}
              {!isConfigured() && <div className="alert err" style={{ fontWeight: 500 }}>Sikika API key is not set. Replies will be saved but not delivered.</div>}
              <div><button className="btn btn-wa">Send WhatsApp reply</button></div>
            </form>
          )}
          {m.channel === "web" && m.phone && (
            <p className="muted">Website message. Follow up by calling or messaging {m.phone}{m.email ? ` or emailing ${m.email}` : ""}.</p>
          )}
        </div>
        <form action={updateMessage} className="card form">
          <input type="hidden" name="id" value={m.id} />
          <h3>Triage</h3>
          <label>Status<select name="status" defaultValue={m.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Topic<select name="category" defaultValue={m.category}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Ward<select name="ward" defaultValue={m.ward ?? ""}><option value="">Unknown</option>{WARDS.map((w) => <option key={w}>{w}</option>)}</select></label>
          <p className="muted" style={{ margin: 0 }}>Sentiment: <b className={`sent-${m.sentiment}`}>{m.sentiment}</b></p>
          <label>Internal note<textarea name="adminNote" defaultValue={m.direction === "in" ? m.adminNote ?? "" : ""} style={{ minHeight: 80 }} /></label>
          <button className="btn btn-green btn-sm">Save</button>
        </form>
      </div>
    </>
  );
}

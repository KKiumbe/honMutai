import { db } from "@/lib/db";
import { Bars } from "@/app/components/Bars";
import { createPoll, togglePoll } from "../../actions";

export default async function Polls() {
  const polls = await db.poll.findMany({
    orderBy: { createdAt: "desc" },
    include: { options: { orderBy: { order: "asc" }, include: { _count: { select: { votes: true } } } }, votes: { select: { channel: true, ward: true } } },
  });
  return (
    <>
      <h1>Opinion polls</h1>
      <p className="muted">The active poll appears on the website and on WhatsApp (people reply <b>2</b> to see it, then vote with P1, P2…). Only one poll is active at a time.</p>
      <form action={createPoll} className="card form" style={{ marginBottom: 24, maxWidth: 640 }}>
        <h3>New poll</h3>
        <label>Question<input name="question" required maxLength={200} /></label>
        <label>Options, one per line (2–9)<textarea name="options" required style={{ minHeight: 110 }} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked style={{ width: "auto" }} /> Make this the active poll</label>
        <div><button className="btn btn-green btn-sm">Create poll</button></div>
      </form>
      <div className="grid grid-2">
        {polls.map((p) => {
          const wa = p.votes.filter((v) => v.channel === "whatsapp").length;
          return (
            <div className="card" key={p.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <h3>{p.question}</h3>
                <form action={togglePoll}><input type="hidden" name="id" value={p.id} /><button className={`btn btn-sm ${p.active ? "btn-gold" : ""}`} style={p.active ? {} : { border: "1px solid var(--line)" }}>{p.active ? "● Active (close)" : "Activate"}</button></form>
              </div>
              <Bars rows={p.options.map((o) => ({ label: `P${o.order} ${o.label}`, value: o._count.votes }))} />
              <p className="muted" style={{ fontSize: ".85rem", marginBottom: 0 }}>{p.votes.length} votes · {wa} WhatsApp · {p.votes.length - wa} website</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { Bars } from "@/app/components/Bars";
import { MessageTable } from "@/app/components/MessageTable";

const inbound = { direction: "in", status: { not: "archived" } };

export default async function Dashboard() {
  const weekAgo = new Date(Date.now() - 7 * 86400_000);
  const [total, week, unread, wa, byCat, byWard, bySent, poll, recent] = await Promise.all([
    db.message.count({ where: inbound }),
    db.message.count({ where: { ...inbound, createdAt: { gte: weekAgo } } }),
    db.message.count({ where: { ...inbound, status: "new" } }),
    db.contact.count(),
    db.message.groupBy({ by: ["category"], where: inbound, _count: true, orderBy: { _count: { category: "desc" } } }),
    db.message.groupBy({ by: ["ward"], where: inbound, _count: true, orderBy: { _count: { ward: "desc" } } }),
    db.message.groupBy({ by: ["sentiment"], where: inbound, _count: true }),
    db.poll.findFirst({ where: { active: true }, include: { options: { orderBy: { order: "asc" }, include: { _count: { select: { votes: true } } } } } }),
    db.message.findMany({ where: inbound, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  return (
    <>
      <h1>Public perception dashboard</h1>
      <div className="kpis">
        <div className="kpi"><b>{total}</b><span>Messages received</span></div>
        <div className="kpi"><b>{week}</b><span>In the last 7 days</span></div>
        <div className="kpi"><b style={{ color: "#b54708" }}>{unread}</b><span>Awaiting review</span></div>
        <div className="kpi"><b>{wa}</b><span>WhatsApp contacts</span></div>
      </div>
      <div className="grid grid-2" style={{ marginBottom: 20 }}>
        <div className="card"><h3>Issues raised</h3><Bars rows={byCat.map((r) => ({ label: r.category, value: r._count }))} /></div>
        <div className="card"><h3>By ward</h3><Bars rows={byWard.map((r) => ({ label: r.ward ?? "Unknown", value: r._count }))} /></div>
        <div className="card"><h3>Sentiment</h3><Bars rows={["positive", "neutral", "negative"].map((s) => ({ label: s, value: bySent.find((x) => x.sentiment === s)?._count ?? 0 }))} /></div>
        <div className="card">
          <h3>Live poll{poll ? `: ${poll.question}` : ""}</h3>
          {poll ? <Bars rows={poll.options.map((o) => ({ label: o.label, value: o._count.votes }))} /> : <p className="muted">No active poll. <Link href="/admin/polls">Create one</Link>.</p>}
        </div>
      </div>
      <div className="card">
        <h3>Latest messages</h3>
        <MessageTable rows={recent} />
      </div>
    </>
  );
}

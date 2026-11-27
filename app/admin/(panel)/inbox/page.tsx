import { db } from "@/lib/db";
import { CATEGORIES, STATUSES, WARDS } from "@/lib/site";
import { MessageTable } from "@/app/components/MessageTable";

type SP = { channel?: string; status?: string; category?: string; ward?: string; q?: string; page?: string };

export default async function Inbox({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = {
    direction: "in",
    ...(sp.channel ? { channel: sp.channel } : {}),
    ...(sp.status ? { status: sp.status } : { status: { not: "archived" } }),
    ...(sp.category ? { category: sp.category } : {}),
    ...(sp.ward ? { ward: sp.ward } : {}),
    ...(sp.q ? { body: { contains: sp.q } } : {}),
  };
  const [rows, count] = await Promise.all([
    db.message.findMany({ where, orderBy: { createdAt: "desc" }, take: 50, skip: (page - 1) * 50 }),
    db.message.count({ where }),
  ]);
  const exportQs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]).toString();

  return (
    <>
      <h1>Inbox <span className="muted" style={{ fontSize: "1rem" }}>({count})</span></h1>
      <form className="toolbar">
        <select name="channel" defaultValue={sp.channel ?? ""}><option value="">All channels</option><option value="whatsapp">WhatsApp</option><option value="web">Website</option></select>
        <select name="status" defaultValue={sp.status ?? ""}><option value="">Open (not archived)</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select name="category" defaultValue={sp.category ?? ""}><option value="">All topics</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="ward" defaultValue={sp.ward ?? ""}><option value="">All wards</option>{WARDS.map((w) => <option key={w}>{w}</option>)}</select>
        <input name="q" placeholder="Search text…" defaultValue={sp.q ?? ""} />
        <button className="btn btn-green btn-sm">Filter</button>
        <a className="btn btn-sm" style={{ border: "1px solid var(--line)" }} href={`/admin/export?${exportQs}`}>⬇ Export CSV</a>
      </form>
      <MessageTable rows={rows} />
      <div className="toolbar" style={{ marginTop: 12 }}>
        {page > 1 && <a href={`?${new URLSearchParams({ ...sp, page: String(page - 1) } as Record<string, string>)}`}>← Newer</a>}
        {page * 50 < count && <a href={`?${new URLSearchParams({ ...sp, page: String(page + 1) } as Record<string, string>)}`}>Older →</a>}
      </div>
    </>
  );
}

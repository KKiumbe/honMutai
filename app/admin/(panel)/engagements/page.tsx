import { db } from "@/lib/db";
import { WARDS } from "@/lib/site";
import { deleteEngagement, saveEngagement } from "../../actions";

export default async function AdminEngagements({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const [items, current] = await Promise.all([
    db.engagement.findMany({ orderBy: { date: "desc" } }),
    edit ? db.engagement.findUnique({ where: { id: edit } }) : null,
  ]);
  const e = current;
  return (
    <>
      <h1>Engagements</h1>
      <form action={saveEngagement} className="card form" style={{ marginBottom: 24 }} key={e?.id ?? "new"}>
        <h3>{e ? "Edit engagement" : "Add engagement"}</h3>
        {e && <input type="hidden" name="id" value={e.id} />}
        <label>Title<input name="title" required defaultValue={e?.title} /></label>
        <div className="row-2">
          <label>Date<input type="date" name="date" required defaultValue={e?.date.toISOString().slice(0, 10)} /></label>
          <label>Location<input name="location" required defaultValue={e?.location} /></label>
        </div>
        <div className="row-2">
          <label>Ward<select name="ward" defaultValue={e?.ward ?? ""}><option value="">—</option>{WARDS.map((w) => <option key={w}>{w}</option>)}</select></label>
          <label>Category<input name="category" defaultValue={e?.category ?? "Community Welfare"} list="cats" /></label>
          <datalist id="cats">{["Education", "Sports", "Youth & Talent", "Empowerment", "Community Welfare", "Innovation", "Economy", "Culture", "Leadership", "Faith"].map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <label>Summary<textarea name="summary" required defaultValue={e?.summary} style={{ minHeight: 90 }} /></label>
        <label>Image URL <span className="muted">(e.g. /images/event.jpg after adding it to public/images)</span><input name="imageUrl" defaultValue={e?.imageUrl ?? ""} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="published" defaultChecked={e?.published ?? true} style={{ width: "auto" }} /> Published on website</label>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-green btn-sm">{e ? "Save changes" : "Add engagement"}</button>
          {e && <a href="/admin/engagements" className="btn btn-sm" style={{ border: "1px solid var(--line)" }}>Cancel</a>}
        </div>
      </form>
      <table className="tbl">
        <thead><tr><th>Date</th><th>Title</th><th>Ward</th><th>Category</th><th>Live</th><th></th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td style={{ whiteSpace: "nowrap" }}>{i.date.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</td>
              <td><a href={`?edit=${i.id}`}>{i.title}</a></td>
              <td>{i.ward ?? "—"}</td>
              <td>{i.category}</td>
              <td>{i.published ? "✓" : "—"}</td>
              <td><form action={deleteEngagement}><input type="hidden" name="id" value={i.id} /><button className="btn btn-sm" style={{ color: "var(--red)", padding: "4px 8px", background: "none" }}>Delete</button></form></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

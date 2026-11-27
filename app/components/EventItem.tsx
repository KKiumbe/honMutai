import type { Engagement } from "@prisma/client";

export function EventItem({ e }: { e: Engagement }) {
  return (
    <div className="event">
      <div className="date">
        <b>{e.date.getDate()}</b>
        <span>{e.date.toLocaleDateString("en-KE", { month: "short", year: "numeric" })}</span>
      </div>
      <div className="card">
        <div style={{ marginBottom: 8 }}>
          <span className="chip">{e.category}</span>
          {e.ward && <span className="chip gold">{e.ward} Ward</span>}
        </div>
        <h3 style={{ marginBottom: 4 }}>{e.title}</h3>
        <div className="muted" style={{ fontSize: ".9rem" }}>📍 {e.location}</div>
        <p style={{ marginBottom: 0 }}>{e.summary}</p>
        {e.imageUrl && <img src={e.imageUrl} alt={e.title} loading="lazy" />}
      </div>
    </div>
  );
}

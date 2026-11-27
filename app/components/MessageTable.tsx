import Link from "next/link";
import type { Message } from "@prisma/client";

export function MessageTable({ rows }: { rows: Message[] }) {
  if (!rows.length) return <p className="muted">No messages yet.</p>;
  return (
    <table className="tbl">
      <thead><tr><th>When</th><th>From</th><th>Message</th><th>Topic</th><th>Ward</th><th>Status</th></tr></thead>
      <tbody>
        {rows.map((m) => (
          <tr key={m.id}>
            <td style={{ whiteSpace: "nowrap" }}>{m.createdAt.toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
            <td>{m.channel === "whatsapp" ? "🟢" : "🌐"} {m.name || m.phone || "Anonymous"}</td>
            <td><Link href={`/admin/inbox/${m.id}`}>{m.body.length > 110 ? m.body.slice(0, 110) + "…" : m.body}</Link> <span className={`sent-${m.sentiment}`}>●</span></td>
            <td>{m.category}</td>
            <td>{m.ward ?? "—"}</td>
            <td className={`s-${m.status}`}>{m.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

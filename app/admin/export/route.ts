import { NextRequest } from "next/server";
import { db } from "@/lib/db";

// Protected by middleware (/admin/*).
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rows = await db.message.findMany({
    where: {
      direction: "in",
      ...(sp.get("channel") ? { channel: sp.get("channel")! } : {}),
      ...(sp.get("status") ? { status: sp.get("status")! } : {}),
      ...(sp.get("category") ? { category: sp.get("category")! } : {}),
      ...(sp.get("ward") ? { ward: sp.get("ward")! } : {}),
      ...(sp.get("q") ? { body: { contains: sp.get("q")! } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // guard against spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = ["date", "channel", "name", "phone", "email", "ward", "category", "sentiment", "status", "message", "note"];
  const csv = [head.join(","), ...rows.map((m) => [m.createdAt.toISOString(), m.channel, m.name, m.phone, m.email, m.ward, m.category, m.sentiment, m.status, m.body, m.adminNote].map(esc).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="feedback-${new Date().toISOString().slice(0, 10)}.csv"` } });
}

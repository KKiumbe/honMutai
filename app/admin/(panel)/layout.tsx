import Link from "next/link";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <aside>
        <Link href="/admin" className="brand"><span className="brand-mark">PM</span><span>Team Prince<small style={{ color: "rgba(255,255,255,.6)" }}>Admin</small></span></Link>
        <Link href="/admin">📊 Dashboard</Link>
        <Link href="/admin/inbox">💬 Inbox</Link>
        <Link href="/admin/inbox?channel=whatsapp">🟢 WhatsApp</Link>
        <Link href="/admin/polls">🗳️ Polls</Link>
        <Link href="/admin/engagements">📍 Engagements</Link>
        <Link href="/admin/settings">⚙️ Settings</Link>
        <Link href="/" target="_blank">↗ View site</Link>
        <form action={logout}><button className="btn btn-sm" style={{ marginTop: 16, background: "rgba(255,255,255,.1)", color: "#fff" }}>Sign out</button></form>
      </aside>
      <main>{children}</main>
    </div>
  );
}

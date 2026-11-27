import Link from "next/link";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/app/components/WhatsAppIcon";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi")}` : null;
  return (
    <>
      <header className="site-header">
        <div className="container">
          <Link href="/" className="brand">
            <span className="brand-mark">PM</span>
            <span>Prince Mutai<small>Ainamoi 2027</small></span>
          </Link>
          <nav className="nav">
            <Link href="/about" className="hide-sm">About</Link>
            <Link href="/engagements" className="hide-sm">Engagements</Link>
            <Link href="/#agenda" className="hide-sm">Agenda</Link>
            <Link href="/feedback" className="btn btn-gold btn-sm">Share your voice</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container">
          <div>
            <strong style={{ color: "#fff" }}>{site.name}</strong>
            <div>{site.seat} · {site.county}</div>
            <div style={{ marginTop: 8 }}>{site.slogan} · {site.hashtag}</div>
          </div>
          <div>
            <div><a href={site.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></div>
            {wa && <div><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>}
            <div><Link href="/feedback" style={{ color: "var(--gold)" }}>Share feedback</Link></div>
          </div>
        </div>
      </footer>
      {wa && (
        <a className="wa-float" href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <span style={{ color: "#fff" }}><WhatsAppIcon size={30} /></span>
        </a>
      )}
    </>
  );
}

import { FeedbackForm } from "@/app/components/FeedbackForm";
import { WhatsAppIcon } from "@/app/components/WhatsAppIcon";
import { site } from "@/lib/site";

export const metadata = { title: "Share your voice" };

export default function Feedback() {
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi")}` : null;
  return (
    <section className="block">
      <div className="container grid grid-2" style={{ gap: 40, alignItems: "start" }}>
        <div>
          <div className="eyebrow">Your voice</div>
          <h1>Ainamoi, tell us what matters</h1>
          <p className="muted">Roads, water, school fees, tea and dairy prices, jobs for the youth, security — or an idea that could change your village. Every message goes straight to the team, and the issues raised shape the agenda.</p>
          {wa && (
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Prefer WhatsApp?</h3>
              <p className="muted">Send <b>Hi</b> to our WhatsApp line for a quick menu: share an issue, vote in the opinion poll, or see upcoming events.</p>
              <a href={wa} className="btn btn-wa" target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Open WhatsApp</a>
            </div>
          )}
        </div>
        <div className="card"><FeedbackForm /></div>
      </div>
    </section>
  );
}

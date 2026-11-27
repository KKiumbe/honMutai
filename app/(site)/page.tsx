import Link from "next/link";
import { db } from "@/lib/db";
import { site, WARDS } from "@/lib/site";
import { portraitPath, findImage } from "@/lib/portrait";
import { EventItem } from "@/app/components/EventItem";
import { PollWidget } from "@/app/components/PollWidget";
import { FeedbackForm } from "@/app/components/FeedbackForm";
import { WhatsAppIcon } from "@/app/components/WhatsAppIcon";

export const dynamic = "force-dynamic";

const PILLARS = [
  { icon: "🎓", title: "Education & Skills", text: "Every child in school and every youth with a skill — from ICT hubs in primary schools to stronger TVETs and support for students going further." },
  { icon: "⚽", title: "Youth, Talent & Sports", text: "Grassroots football, volleyball, music and digital creators. Talent deserves opportunity, and our pitches are where future stars are made." },
  { icon: "🤝", title: "Economic Empowerment", text: "Adui ni umaskini. Backing self-help groups, women's groups, mama mboga and boda boda operators to grow their livelihoods." },
  { icon: "💡", title: "Innovation & Industry", text: "Cottage industries, clean energy and investment partnerships that create jobs here at home — the entrepreneurial dream, in Ainamoi." },
  { icon: "🌱", title: "Farmers & Livelihoods", text: "Tea and dairy are the backbone of Ainamoi. Fair returns and better support for the farmers who feed our families." },
  { icon: "❤️", title: "Community & Compassion", text: "Standing with families in times of need, honouring our elders and caring for those with special needs. Compassion is leadership." },
];

const LEADER_PHOTOS = [
  { src: "/images/leaders/statehouse-5.jpg", caption: "UDA Party Aspirants Forum led by Party Leader H.E. President William Ruto — State House, Nairobi, 4 Feb 2026", wide: true },
  { src: "/images/leaders/kericho-tour-rally.jpg", caption: "H.E. President William Ruto addresses residents in Kapsoit town during the Presidential Tour of Kericho, Sept 2026" },
  { src: "/images/leaders/kericho-tour-1.jpg", caption: "Kapsoit town: \"Kericho is ready. The people are ready. The future is ours.\"" },
  { src: "/images/leaders/statehouse-1.jpg", caption: "With fellow UDA aspirants at State House" },
  { src: "/images/leaders/statehouse-4.jpg", caption: "UDA aspirants from across the country at the inaugural forum" },
  { src: "/images/leaders/caucus-1.jpg", caption: "Addressing the Kericho Caucus fundraiser for former Governor Prof. Paul Chepkwony" },
  { src: "/images/leaders/caucus-4.jpg", caption: "With Kericho Caucus leadership and the Nairobi business community" },
  { src: "/images/leaders/kiico-2.jpg", caption: "Kenya International Investment Conference (KIICO) 2026, Nairobi" },
];

export default async function Home() {
  const [events, poll, eventCount] = await Promise.all([
    db.engagement.findMany({ where: { published: true }, orderBy: { date: "desc" }, take: 4 }),
    db.poll.findFirst({ where: { active: true }, orderBy: { createdAt: "desc" }, include: { options: { orderBy: { order: "asc" }, include: { _count: { select: { votes: true } } } } } }),
    db.engagement.count({ where: { published: true } }),
  ]);
  const portrait = portraitPath();
  const handshake = findImage("ruto-handshake");
  const featured = "/images/leaders/statehouse-2.jpg";
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi")}` : null;

  return (
    <>
      <section className="hero">
        <div className="container">
          <div>
            <span className="tagpill"><span className="uda-dot" /> {site.party} · {site.partySlogan} · MP Ainamoi 2027 · {site.hashtag}</span>
            <h1>Anza Fresh<br />na <span>Prince Mutai</span></h1>
            <p className="lead">
              Entrepreneur, son of Ainamoi and a voice for the youth, farmers and families of our constituency.
              We left home to change home — and every voice in Ainamoi counts.
            </p>
            <div className="ctas">
              <Link href="/feedback" className="btn btn-gold">Share your views</Link>
              {wa && <a href={wa} className="btn btn-wa" target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Talk to us on WhatsApp</a>}
              <Link href="/engagements" className="btn btn-ghost">See engagements</Link>
            </div>
          </div>
          {handshake ? (
            <div className="hero-collage">
              <figure className="hero-photo">
                <img src={handshake} alt="Hon. Prince Mutai shaking hands with H.E. President William Ruto at Torit Primary School, Kapsoit" />
                <figcaption>
                  With H.E. President William Ruto
                  <span>Presidential Tour · Torit Primary School, Kapsoit · 11 Sept 2026</span>
                </figcaption>
              </figure>
              <figure className="hero-inset">
                <img src="/images/leaders/kericho-tour-motorcade.jpg" alt="Hon. Prince Mutai greeting crowds from the motorcade during the Presidential Tour of Kericho" />
                <figcaption>Kericho is ready ✌️</figcaption>
              </figure>
            </div>
          ) : (
            <div className="portrait">
              {portrait ? <img src={portrait} alt={site.name} /> : <span className="mono">PM</span>}
              <div className="cap">{site.name}<br /><span style={{ color: "var(--gold)", fontWeight: 600 }}>{site.tagline}</span></div>
            </div>
          )}
        </div>
      </section>

      <div className="container">
        <div className="stats">
          <div><b>{WARDS.length}</b><span>Wards, one Ainamoi</span></div>
          <div><b>{eventCount}+</b><span>Community engagements</span></div>
          <div><b>13K+</b><span>Facebook followers</span></div>
          <div><b>24/7</b><span>WhatsApp feedback line</span></div>
        </div>
      </div>

      <section className="block">
        <div className="container">
          <div className="feature">
            <div className="feature-img">
              <img src={featured} alt="UDA Party Aspirants Forum at State House, Nairobi" />
            </div>
            <div className="feature-text">
              <div className="eyebrow" style={{ color: "#7a5b00" }}>{site.partyFull} · {site.party}</div>
              <h2><span className="tutam">{site.partySlogan}</span> Working with the President to deliver for Ainamoi</h2>
              <p><b>{site.partySlogan}!</b> Hon. Prince Mutai stands firmly with H.E. President William Ruto and the {site.party} team for 2027. Together we will keep the momentum going: empowering hustlers, mama mboga and boda boda operators, backing our tea and dairy farmers and bringing national development home to every ward in Ainamoi.</p>
              <p className="muted" style={{ marginBottom: 0 }}>UDA Party Aspirants Forum, State House, Nairobi · 4 Feb 2026</p>
            </div>
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">With leaders</div>
            <h2>Building the networks that deliver for Ainamoi</h2>
            <p className="muted">From the Presidential Tour of Kericho and the {site.party} Aspirants Forum at State House to the Kericho Caucus and the Kenya International Investment Conference.</p>
          </div>
          <div className="gallery">
            {LEADER_PHOTOS.map((p) => (
              <figure key={p.src} className={p.wide ? "wide" : ""}>
                <img src={p.src} alt={p.caption} loading="lazy" />
                <figcaption>{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="block" id="agenda">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">The agenda</div>
            <h2>What we are building together</h2>
            <p className="muted">Shaped by conversations in every ward — at school prayer days, self-help group launches, football pitches and fundraisers across Ainamoi.</p>
          </div>
          <div className="grid grid-3">
            {PILLARS.map((p) => (
              <div className="card pillar" key={p.title}>
                <div className="icon">{p.icon}</div>
                <h3>{p.title}</h3>
                <p className="muted" style={{ marginBottom: 0 }}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="container grid grid-2" style={{ alignItems: "start", gap: 40 }}>
          <div>
            <div className="eyebrow">On the ground</div>
            <h2>Recent engagements</h2>
            <div className="timeline" style={{ marginTop: 20 }}>
              {events.map((e) => <EventItem key={e.id} e={e} />)}
            </div>
            <p><Link href="/engagements" className="btn btn-green" style={{ marginTop: 12 }}>All engagements →</Link></p>
          </div>
          <div style={{ position: "sticky", top: 90 }}>
            {poll && (
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="eyebrow">Opinion poll</div>
                <PollWidget pollId={poll.id} question={poll.question} options={poll.options.map((o) => ({ id: o.id, label: o.label, votes: o._count.votes }))} />
                <p className="muted" style={{ fontSize: ".85rem", marginBottom: 0 }}>You can also vote on WhatsApp — send <b>2</b> to our number.</p>
              </div>
            )}
            <div className="card">
              <div className="eyebrow">Your voice</div>
              <h3>Tell Prince what matters to you</h3>
              <FeedbackForm />
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2 style={{ color: "#fff" }}>Ainamoi, are you ready?</h2>
              <p style={{ margin: 0, color: "rgba(255,255,255,.85)" }}>Send <b>Hi</b> on WhatsApp to share an issue, vote in polls and get updates from Team Prince. {site.hashtag}</p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {wa && <a href={wa} className="btn btn-wa" target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Send &ldquo;Hi&rdquo;</a>}
              <Link href="/feedback" className="btn btn-gold">Write to us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

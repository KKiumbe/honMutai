import Link from "next/link";
import { site } from "@/lib/site";
import { portraitPath } from "@/lib/portrait";

export const metadata = { title: "About" };

export default function About() {
  const portrait = portraitPath();
  return (
    <section className="block">
      <div className="container grid grid-2" style={{ gap: 48, alignItems: "start" }}>
        <div className="portrait" style={{ background: "var(--green-800)", maxWidth: 440 }}>
          {portrait ? <img src={portrait} alt={site.name} /> : <span className="mono">PM</span>}
        </div>
        <div>
          <div className="eyebrow">About</div>
          <h1>{site.name}</h1>
          <p className="lead" style={{ fontSize: "1.15rem" }}><b>&ldquo;We left home to change home.&rdquo;</b></p>
          <p>Prince Kipkoech Mutai is a son of Kericho, raised in the community of Maso, which he calls his second home in Ainamoi and credits with shaping his formative years. A graduate of Masinde Muliro University, he is the founder and CEO of Prince Capital Properties, which he started in 2017.</p>
          <p>His story is one of perseverance. Having faced moments when he had every reason to give up, he built a business from the ground up, and he believes the same entrepreneurial spirit can transform Ainamoi. His message to young people is simple: <i>adui ni umaskini, rauka ukajitume.</i></p>
          <p>Across Kapsoit, Ainamoi, Kapkugerwet, Kipchebor, Kipchimchim and Kapsaos wards, he has been present at school prayer days and fundraisers, self-help group launches, grassroots football matches, church services and family gatherings. He listens to the people he hopes to serve.</p>
          <p>He is seeking to represent Ainamoi Constituency as Member of Parliament in 2027. <b>{site.slogan}.</b></p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
            <Link href="/feedback" className="btn btn-gold">Share your views</Link>
            <a href={site.facebook} className="btn btn-green" target="_blank" rel="noopener noreferrer">Follow on Facebook</a>
          </div>
        </div>
      </div>
    </section>
  );
}

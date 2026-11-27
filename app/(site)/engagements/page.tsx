import Link from "next/link";
import { db } from "@/lib/db";
import { WARDS } from "@/lib/site";
import { EventItem } from "@/app/components/EventItem";

export const dynamic = "force-dynamic";
export const metadata = { title: "Engagements" };

export default async function Engagements({ searchParams }: { searchParams: Promise<{ ward?: string; category?: string }> }) {
  const { ward, category } = await searchParams;
  const [events, cats] = await Promise.all([
    db.engagement.findMany({ where: { published: true, ...(ward ? { ward } : {}), ...(category ? { category } : {}) }, orderBy: { date: "desc" } }),
    db.engagement.findMany({ where: { published: true }, distinct: ["category"], select: { category: true } }),
  ]);
  const q = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ ward, category, ...p }).filter(([, v]) => v) as [string, string][]).toString();
    return s ? `/engagements?${s}` : "/engagements";
  };

  return (
    <section className="block">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="section-head">
          <div className="eyebrow">On the ground in Ainamoi</div>
          <h1>Public engagements</h1>
          <p className="muted">Schools, self-help groups, churches, football pitches and family fundraisers — Prince Mutai shows up for the people of Ainamoi.</p>
        </div>
        <div className="filters">
          <Link href={q({ ward: undefined })} className={!ward ? "on" : ""}>All wards</Link>
          {WARDS.map((w) => <Link key={w} href={q({ ward: w })} className={ward === w ? "on" : ""}>{w}</Link>)}
        </div>
        <div className="filters">
          <Link href={q({ category: undefined })} className={!category ? "on" : ""}>All topics</Link>
          {cats.map(({ category: c }) => <Link key={c} href={q({ category: c })} className={category === c ? "on" : ""}>{c}</Link>)}
        </div>
        <div className="timeline">
          {events.length ? events.map((e) => <EventItem key={e.id} e={e} />) : <p className="muted">No engagements match this filter yet.</p>}
        </div>
      </div>
    </section>
  );
}

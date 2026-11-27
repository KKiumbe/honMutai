"use client";
import { useState } from "react";

type Option = { id: string; label: string; votes: number };

export function PollWidget({ pollId, question, options }: { pollId: string; question: string; options: Option[] }) {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function vote(optionId: string) {
    setBusy(true); setError(null);
    const res = await fetch("/api/polls/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pollId, optionId }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) setCounts(json.counts);
    else { setError(json.error ?? "Could not record vote"); setCounts(Object.fromEntries(options.map((o) => [o.id, o.votes]))); }
  }

  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  return (
    <div>
      <h3>{question}</h3>
      {options.map((o) => {
        const pct = counts && total ? Math.round(((counts[o.id] ?? 0) / total) * 100) : 0;
        return (
          <button key={o.id} className="poll-opt" disabled={busy || !!counts} onClick={() => vote(o.id)}>
            {counts && <div className="bar" style={{ width: `${pct}%` }} />}
            <span>{o.label}{counts && <b>{pct}%</b>}</span>
          </button>
        );
      })}
      {counts && <p className="muted" style={{ fontSize: ".85rem" }}>{error ?? "Asante for voting!"} {total} vote{total === 1 ? "" : "s"} so far, including WhatsApp.</p>}
    </div>
  );
}

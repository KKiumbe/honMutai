"use client";
import { useState } from "react";
import { CATEGORIES, WARDS } from "@/lib/site";

export function FeedbackForm() {
  const [state, setState] = useState<{ status: "idle" | "sending" | "ok" | "err"; msg?: string }>({ status: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ status: "sending" });
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const json = await res.json().catch(() => ({}));
    if (res.ok) { form.reset(); setState({ status: "ok", msg: `Asante! Your message has been received${json.ref ? ` (ref ${json.ref})` : ""}. The team reads every submission.` }); }
    else setState({ status: "err", msg: json.error ?? "Something went wrong. Please try again." });
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row-2">
        <label>Your name <span className="muted">(optional)</span><input name="name" maxLength={100} autoComplete="name" /></label>
        <label>Phone <span className="muted">(optional)</span><input name="phone" inputMode="tel" maxLength={15} placeholder="07XX XXX XXX" autoComplete="tel" /></label>
      </div>
      <div className="row-2">
        <label>Ward
          <select name="ward" defaultValue="">
            <option value="">Select your ward</option>
            {WARDS.map((w) => <option key={w}>{w}</option>)}
            <option value="Outside">Outside Ainamoi</option>
          </select>
        </label>
        <label>Topic
          <select name="category" defaultValue="">
            <option value="">Choose a topic (or let us sort it)</option>
            {CATEGORIES.filter((c) => c !== "General").map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <label>Your message, idea or opinion<textarea name="message" required minLength={5} maxLength={3000} placeholder="Tell us what matters to you and your community…" /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state.status === "ok" && <div className="alert ok">{state.msg}</div>}
      {state.status === "err" && <div className="alert err">{state.msg}</div>}
      <div><button className="btn btn-green" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Send to Team Prince"}</button></div>
      <p className="muted" style={{ fontSize: ".85rem", margin: 0 }}>Your details are used only by the campaign team to follow up on your message.</p>
    </form>
  );
}

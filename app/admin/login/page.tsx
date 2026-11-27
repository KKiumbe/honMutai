"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--green-900)", padding: 20 }}>
      <form action={action} className="card form" style={{ width: "100%", maxWidth: 380 }}>
        <div className="brand"><span className="brand-mark">PM</span><span>Team Prince<small>Admin</small></span></div>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {state?.error && <div className="alert err">{state.error}</div>}
        <button className="btn btn-green" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

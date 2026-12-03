"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) { setError("Authentication is not configured. Set Supabase URL and publishable key."); setBusy(false); return; }
    const { error } = await createBrowserClient(url, key).auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    if (error) { setError(error.message); setBusy(false); return; }
    window.location.assign("/dashboard");
  }
  return <form onSubmit={submit}><div className="field"><label htmlFor="email">Email address</label><input required id="email" name="email" type="email" autoComplete="username" /></div><div className="field"><label htmlFor="password">Password</label><input required id="password" name="password" type="password" autoComplete="current-password" /></div>{error && <p className="error">{error}</p>}<button className="btn btn-primary" style={{ width: "100%", marginTop: 22 }} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form>;
}

"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { createAuthClient } from "@neon/auth/next";

const authClient = createAuthClient();

type Props = { mode: "register" | "worker-register" | "customer-login" | "worker-login"; selectedPlan?: string; children?: ReactNode };

export function AuthForm({ mode, selectedPlan = "free-trial", children }: Props) {
  const registering = mode === "register" || mode === "worker-register";
  const customer = mode === "register";
  const worker = mode === "worker-login" || mode === "worker-register";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const result = registering
        ? await authClient.signUp.email({ email, password, name: String(form.get("fullName") ?? "").trim() })
        : await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message || "Unable to authenticate.");
      if (customer) {
        const response = await fetch("/api/customer-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName: String(form.get("fullName") ?? "").trim(), planKey: String(form.get("subscription") ?? selectedPlan) }),
        });
        const saved = await response.json();
        if (!response.ok) throw new Error(saved.error || "Your account was created, but we could not save the selected plan.");
      }
      const planKey = String(form.get("subscription") ?? selectedPlan);
      window.location.assign(worker ? (mode === "worker-register" ? "/worker-apply" : "/team") : customer && planKey !== "free-trial" ? `/checkout?plan=${encodeURIComponent(planKey)}` : "/customer");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}>
    {registering && children}
    {!registering && <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label>}
    <label>Password<input type="password" name="password" placeholder={registering ? "At least 8 characters" : "Enter your password"} autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} required /></label>
    {registering && !children && <input type="hidden" name="subscription" value={selectedPlan} />}
    {!registering && <div className="auth-row"><label className="remember-label"><input type="checkbox" name="remember" /> Remember me</label><a href="mailto:hello@wellnest.example?subject=Password%20help">Forgot password?</a></div>}
    <button className={`button ${registering ? "button-bright" : "button-dark"} auth-submit`} type="submit" disabled={busy}>{busy ? "Please wait…" : registering ? "Create account" : "Log in"} <span>→</span></button>
    {message && <p className="auth-form-message" role="alert">{message}</p>}
  </form>;
}

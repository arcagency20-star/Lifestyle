import { Brand } from "@/components/Brand";
import { AuthForm } from "@/components/AuthForm";

export default function TeamRegisterPage() {
  return <main className="worker-login-page"><header><Brand /><a href="/team/login">Already on the team? Log in →</a></header><section className="worker-login-card"><span className="auth-kicker auth-kicker-bright">JOIN THE WELLNEST TEAM</span><h1>Create your team account.</h1><p>Create a secure account first, then submit your professional application for review.</p><AuthForm mode="worker-register"><label>Your name<input type="text" name="fullName" placeholder="Your full name" autoComplete="name" minLength={2} maxLength={120} required /></label><label>Work email<input type="email" name="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label></AuthForm><a className="worker-join-link" href="/worker-apply">Already submitted an application? Return to the form →</a></section></main>;
}

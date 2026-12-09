import Link from "next/link";

export default function AccessDeniedPage() {
  return <main className="worker-login-page"><section className="worker-login-card">
    <span className="auth-kicker auth-kicker-bright">ACCESS RESTRICTED</span>
    <h1>This account does not have access to this area.</h1>
    <p>If you believe this is a mistake, contact the Wellnest administrator.</p>
    <Link className="worker-join-link" href="/">Return to the home page →</Link>
  </section></main>;
}

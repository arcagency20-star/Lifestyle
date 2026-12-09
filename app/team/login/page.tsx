import { Brand } from "@/components/Brand";
import { AuthForm } from "@/components/AuthForm";

export default function WorkerLoginPage() {
  return <main className="worker-login-page"><header><Brand /><a href="/team">← Back to worker portal</a></header><section className="worker-login-card"><span className="auth-kicker auth-kicker-bright">WELLNEST TEAM</span><h1>Welcome back.</h1><p>Sign in to your team workspace to manage sessions, follow-ups and customer care.</p><AuthForm mode="worker-login" /><p className="worker-login-note">Sign in with your Wellnest team account.</p><a className="worker-join-link" href="/team/register">New to Wellnest? Create a team account →</a><p><a className="worker-join-link" href="/worker-apply">Already applied? Open the application form →</a></p></section></main>;
}

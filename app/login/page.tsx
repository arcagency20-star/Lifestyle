import { Brand } from "@/components/Brand";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return <main className="auth-page">
    <section className="auth-photo auth-photo-login" aria-label="A calm wellness studio">
      <Brand light />
      <div className="auth-photo-copy"><span className="auth-kicker">YOUR NEXT CHAPTER</span><h1>A little care<br />goes a long way.</h1><p>Pick up where you left off, with your support team in your corner.</p></div>
      <span className="photo-credit">Move at your own pace · Wellnest</span>
    </section>
    <section className="auth-panel">
      <a className="auth-back" href="/">← Back to Wellnest</a>
      <div className="auth-form-wrap"><span className="auth-kicker auth-kicker-bright">WELCOME BACK</span><h2>Log in to your account</h2><p className="auth-intro">Your plan and your people are right here.</p>
        <AuthForm mode="customer-login" />
        <p className="auth-switch">New to Wellnest? <a href="/register">Create an account</a></p>
        <p className="prototype-note">Your sign-in is protected by Wellnest’s managed authentication service.</p>
      </div>
    </section>
  </main>;
}

import { Brand } from "@/components/Brand";
import { AuthForm } from "@/components/AuthForm";
import { PLAN_CATALOG } from "@/lib/plans";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: selectedPlan } = await searchParams;
  const activePlan = PLAN_CATALOG.some(item => item.id === selectedPlan) ? selectedPlan : "free-trial";
  return <main className="auth-page register-page">
    <section className="auth-photo auth-photo-register" aria-label="Outdoor movement and wellbeing">
      <Brand light />
      <div className="auth-photo-copy"><span className="auth-kicker">CARE THAT FITS REAL LIFE</span><h1>Start with what<br />feels right for you.</h1><p>Choose a focus today. Your plan can grow and change with you.</p></div>
      <span className="photo-credit">Small steps. More good days. · Wellnest</span>
    </section>
    <section className="auth-panel register-panel">
      <a className="auth-back" href="/">← Back to Wellnest</a>
      <div className="auth-form-wrap register-form-wrap"><span className="auth-kicker auth-kicker-bright">LET’S GET STARTED</span><h2>Create your account</h2><p className="auth-intro">Tell us how to reach you, then choose your subscription focus.</p>
        <AuthForm mode="register" selectedPlan={activePlan}><label>Your name<input type="text" name="fullName" placeholder="Your name" autoComplete="name" minLength={2} maxLength={120} required /></label><label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label><fieldset className="plan-choices"><legend>Choose your subscription</legend><p className="plan-hint">Select a starting point. You can adjust your support later.</p>
          {PLAN_CATALOG.map(plan => <label className={`plan-choice plan-${plan.tone.replace("membership-", "")}`} key={plan.id}><input type="radio" name="subscription" value={plan.id} defaultChecked={activePlan === plan.id} /><span className="plan-icon">{plan.icon}</span><span className="plan-copy"><strong>{plan.name} · {plan.priceKes === 0 ? "Free" : `KSh ${plan.priceKes.toLocaleString("en-KE")} / month`}</strong><small>{plan.features.join(" · ")}</small></span><span className="plan-check" aria-hidden="true">✓</span></label>)}
        </fieldset></AuthForm>
        <p className="auth-switch">Already a member? <a href="/login">Log in</a></p>
        <p className="prototype-note">Your account is created first. Paid plans continue to M-Pesa checkout; payments renew manually each month.</p>
      </div>
    </section>
  </main>;
}

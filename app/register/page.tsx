import { Brand } from "@/components/Brand";

const plans = [
  { name: "Move", detail: "Coaching for strength, movement and steady progress.", icon: "✦", tone: "plan-lime" },
  { name: "Nourish", detail: "Practical nutrition support shaped around your life.", icon: "◒", tone: "plan-peach" },
  { name: "Whole self", detail: "Movement, nutrition and mental wellbeing together.", icon: "✳", tone: "plan-violet" },
];

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: selectedPlan } = await searchParams;
  const activePlan = plans.some(item => item.name.toLowerCase().replaceAll(" ", "-") === selectedPlan) ? selectedPlan : "move";
  return <main className="auth-page register-page">
    <section className="auth-photo auth-photo-register" aria-label="Outdoor movement and wellbeing">
      <Brand light />
      <div className="auth-photo-copy"><span className="auth-kicker">CARE THAT FITS REAL LIFE</span><h1>Start with what<br />feels right for you.</h1><p>Choose a focus today. Your plan can grow and change with you.</p></div>
      <span className="photo-credit">Small steps. More good days. · Wellnest</span>
    </section>
    <section className="auth-panel register-panel">
      <a className="auth-back" href="/">← Back to Wellnest</a>
      <div className="auth-form-wrap register-form-wrap"><span className="auth-kicker auth-kicker-bright">LET’S GET STARTED</span><h2>Create your account</h2><p className="auth-intro">Tell us how to reach you, then choose your subscription focus.</p>
        <div className="auth-form">
          <div className="auth-fields-row"><label>Your name<input type="text" name="name" placeholder="Your name" autoComplete="name" /></label><label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" /></label></div>
          <fieldset className="plan-choices"><legend>Choose your subscription</legend><p className="plan-hint">Select a starting point. You can adjust your support later.</p>
            {plans.map(plan => { const value = plan.name.toLowerCase().replaceAll(" ", "-"); return <label className={`plan-choice ${plan.tone}`} key={plan.name}><input type="radio" name="subscription" value={value} defaultChecked={activePlan === value} /><span className="plan-icon">{plan.icon}</span><span className="plan-copy"><strong>{plan.name}</strong><small>{plan.detail}</small></span><span className="plan-check" aria-hidden="true">✓</span></label>; })}
          </fieldset>
          <button className="button button-bright auth-submit" type="button">Continue <span>→</span></button>
        </div>
        <p className="auth-switch">Already a member? <a href="/login">Log in</a></p>
        <p className="prototype-note">Preview only: this selection is not saved and no payment is taken. Account setup and subscription checkout will be connected next.</p>
      </div>
    </section>
  </main>;
}


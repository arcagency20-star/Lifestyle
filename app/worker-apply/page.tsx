import { Brand } from "@/components/Brand";
import { WorkerApplicationForm } from "@/components/WorkerApplicationForm";

export default function WorkerApplyPage() {
  return <main className="worker-apply-page">
    <header className="worker-apply-header"><Brand /><a href="/team">Worker portal <span>↗</span></a></header>
    <section className="worker-apply-hero"><div><span className="auth-kicker auth-kicker-bright">JOIN THE WELLNEST TEAM</span><h1>Bring your care<br />to good work.</h1><p>Apply to work with our movement, nutrition and mental wellbeing team. Applications are reviewed by our administrators.</p></div><div className="worker-apply-photo" role="img" aria-label="Wellbeing professionals practicing together" /></section>
    <section className="worker-apply-content"><div className="application-intro"><div className="eyebrow">PROFESSIONAL APPLICATION</div><h2>Tell us about your practice.</h2><p>Share your details and relevant qualifications so the team can review your fit and follow up with you.</p><div className="application-steps"><span><b>01</b> Your details</span><i /><span><b>02</b> Qualifications</span><i /><span><b>03</b> CRM review</span></div></div>
      <div className="application-notice"><strong>Private application</strong><p>When submitted, your contact details and professional information are saved to the Wellnest review database. Document uploads are not available yet; please do not attach files.</p></div>
      <WorkerApplicationForm />
    </section>
    <footer className="worker-apply-footer"><Brand /><span>Thoughtful care starts with thoughtful people.</span></footer>
  </main>;
}

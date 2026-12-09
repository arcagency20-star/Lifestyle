"use client";

import { useState, type FormEvent } from "react";

export function WorkerApplicationForm() {
  const [cvName, setCvName] = useState("");
  const [credentialName, setCredentialName] = useState("");
  const [previewReady, setPreviewReady] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewReady(true);
  }

  return <form className="worker-application-form" onSubmit={handleSubmit}>
    <div className="application-fields">
      <label>Full name<input name="fullName" autoComplete="name" placeholder="Your full name" required /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+254 …" required /></label>
      <label>Professional role<select name="role" defaultValue="" required><option value="" disabled>Select your discipline</option><option>Fitness instructor</option><option>Nutritionist</option><option>Psychologist</option><option>Other wellbeing professional</option></select></label>
      <label>Qualifications<textarea name="qualifications" rows={3} placeholder="Relevant qualifications and professional registration" required /></label>
      <label>Experience<textarea name="experience" rows={3} placeholder="Briefly describe your experience and approach" required /></label>
    </div>
    <div className="application-uploads">
      <label className="upload-card"><span className="upload-symbol">↑</span><strong>CV or résumé</strong><small>{cvName || "PDF or DOCX · up to 10 MB"}</small><input type="file" accept=".pdf,.doc,.docx" onChange={event => setCvName(event.target.files?.[0]?.name ?? "")} /></label>
      <label className="upload-card"><span className="upload-symbol">✳</span><strong>Qualifications or licenses</strong><small>{credentialName || "PDF, JPG or PNG · up to 10 MB"}</small><input type="file" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={event => setCredentialName(Array.from(event.target.files ?? []).map(file => file.name).join(", "))} /></label>
    </div>
    <label className="application-consent"><input type="checkbox" required /> I confirm the information is accurate and consent to Wellnest reviewing this application.</label>
    <button className="button button-bright auth-submit" type="submit">Preview application <span>→</span></button>
    {previewReady && <p className="application-preview-state" role="status">Preview ready. Your details and file selections have not been sent or saved. Secure CRM review is not connected yet.</p>}
  </form>;
}


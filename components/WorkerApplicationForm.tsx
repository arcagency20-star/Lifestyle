"use client";

import { useState, type FormEvent } from "react";

export function WorkerApplicationForm() {
  const [previewReady, setPreviewReady] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPreviewReady(false);
    try {
      const response = await fetch("/api/worker-applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: form.get("fullName"), email: form.get("email"), phone: form.get("phone"), role: form.get("role"), qualifications: form.get("qualifications"), experience: form.get("experience"), consent: form.get("consent") === "on" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Please check your details and try again.");
      setPreviewReady(true);
      formElement.reset();
    } catch (error) {
      setPreviewReady(false);
      window.alert(error instanceof Error ? error.message : "We couldn't submit your application.");
    }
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
    <label className="application-consent"><input type="checkbox" name="consent" required /> I confirm the information is accurate and consent to Wellnest reviewing this application.</label>
    <button className="button button-bright auth-submit" type="submit">Submit application <span>→</span></button>
    {previewReady && <p className="application-preview-state" role="status">Application submitted. Wellnest can now review it in the database. Please allow the team time to follow up.</p>}
  </form>;
}

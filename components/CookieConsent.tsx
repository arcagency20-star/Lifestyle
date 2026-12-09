"use client";

import { useEffect, useState } from "react";

type Choices = { necessary: true; analytics: boolean; marketing: boolean; savedAt: string };
const STORAGE_KEY = "wellnest-cookie-consent";

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const loadChoices = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) { setOpen(true); return; }
        const choices = JSON.parse(stored) as Partial<Choices>;
        setAnalytics(choices.analytics === true);
        setMarketing(choices.marketing === true);
        setOpen(false);
      } catch { setOpen(true); }
    };
    loadChoices();
    const show = () => { loadChoices(); setOpen(true); };
    window.addEventListener("wellnest:cookie-settings", show);
    return () => window.removeEventListener("wellnest:cookie-settings", show);
  }, []);

  function save(optional: boolean) {
    const choices: Choices = { necessary: true, analytics: optional && analytics, marketing: optional && marketing, savedAt: new Date().toISOString() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(choices)); } catch { /* The selected preferences remain active for this visit. */ }
    setOpen(false);
  }

  if (!open) return null;
  return <section className="cookie-consent" aria-label="Cookie preferences" aria-live="polite">
    <div className="cookie-copy"><span className="cookie-kicker">YOUR PRIVACY, YOUR CHOICE</span><h2>Choose your cookie settings</h2><p>Necessary storage keeps sign-in and site preferences working. Optional analytics and marketing trackers are not currently active; your choices will be saved for these categories.</p><a href="/privacy#cookies">Read our privacy and cookie information</a></div>
    <div className="cookie-options">
      <label><span><strong>Necessary</strong><small>Always on for core site features</small></span><input type="checkbox" checked disabled aria-label="Necessary cookies are always active" /></label>
      <label><span><strong>Analytics</strong><small>Help us understand site use</small></span><input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)} /></label>
      <label><span><strong>Marketing</strong><small>Support relevant communications</small></span><input type="checkbox" checked={marketing} onChange={e => setMarketing(e.target.checked)} /></label>
      <div className="cookie-actions"><button type="button" className="cookie-secondary" onClick={() => { setAnalytics(false); setMarketing(false); save(false); }}>Reject optional</button><button type="button" className="cookie-secondary" onClick={() => save(true)}>Save choices</button><button type="button" className="cookie-primary" onClick={() => { setAnalytics(true); setMarketing(true); try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics: true, marketing: true, savedAt: new Date().toISOString() } satisfies Choices)); } catch {} setOpen(false); }}>Allow all</button></div>
    </div>
  </section>;
}

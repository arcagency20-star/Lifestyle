import { CookieSettingsButton } from "@/components/CookieSettingsButton";

export default function PrivacyPage() {
  return <main className="privacy-page"><a className="privacy-back" href="/">← Back to Wellnest</a><span className="eyebrow">WELLNEST · PRIVACY</span><h1>Privacy and cookie information</h1><p className="privacy-lede">A clear summary of the choices currently available on this website.</p>
    <section id="cookies"><h2>Cookie choices</h2><p>Necessary browser storage supports core site functions, such as remembering your cookie preferences and sign-in sessions. Optional analytics and marketing trackers are not currently loaded. The cookie panel stores your choice for each category so it can be honored if optional tools are added later.</p><CookieSettingsButton className="button button-dark" /></section>
    <section><h2>AI assistant</h2><p>If you use the Wellnest assistant, the messages you send are forwarded from this website’s server to the Ollama service configured by Wellnest so it can generate a reply. This app does not save assistant conversations to its database. Avoid entering sensitive health or personal information. Retention and access at the configured AI service depend on how that service is operated.</p><p>The assistant provides general information and is not a substitute for care from a qualified professional.</p></section>
    <section><h2>Contact</h2><p>For privacy questions, contact <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@wellnest.example"}`}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@wellnest.example"}</a>.</p></section>
  </main>;
}

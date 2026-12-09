"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Message = { role: "user" | "assistant"; content: string };
const welcome: Message = { role: "assistant", content: "Hi, I’m Wellnest’s wellbeing assistant. I can help you explore movement, nutrition, and everyday wellbeing." };

export function WellbeingAssistant() {
  const pathname = usePathname();
  const [isPublicSurface, setIsPublicSurface] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const subdomain = window.location.hostname.toLowerCase().split(".")[0];
    const privatePath = pathname.startsWith("/team") || pathname.startsWith("/admin") || pathname.startsWith("/worker-apply");
    setIsPublicSurface(!privatePath && !["team", "workers", "admin"].includes(subdomain));
  }, [pathname]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, busy]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next); setPrompt(""); setBusy(true); setError("");
    try {
      const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-10) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "The assistant is unavailable right now.");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The assistant is unavailable right now.");
    } finally { setBusy(false); }
  }

  if (!isPublicSurface) return null;
  return <div className="assistant-root">
    {open && <section className="assistant-panel" aria-label="Wellnest AI assistant">
      <header className="assistant-header"><span className="assistant-avatar">✳</span><div><strong>Wellnest assistant</strong><small>Here to help you find a starting point</small></div><button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Close assistant">×</button></header>
      <div className="assistant-messages" aria-live="polite">{messages.map((message, index) => <p key={`${index}-${message.role}`} className={`assistant-message ${message.role}`}>{message.content}</p>)}{busy && <p className="assistant-message assistant">Thinking…</p>}<div ref={endRef} /></div>
      <p className="assistant-disclosure">AI-generated guidance is general information, not medical or mental health care. Avoid sharing sensitive personal or health details.</p>
      {error && <p className="assistant-error" role="alert">{error}</p>}
      <form className="assistant-form" onSubmit={send}><label className="sr-only" htmlFor="assistant-prompt">Ask the wellbeing assistant</label><input id="assistant-prompt" value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={2000} placeholder="What would you like help with?" disabled={busy} /><button type="submit" disabled={busy || !prompt.trim()} aria-label="Send message">↑</button></form>
    </section>}
    <button type="button" className="assistant-launcher" onClick={() => setOpen(value => !value)} aria-expanded={open}><span>✳</span>{open ? "Close" : "Ask Wellnest"}</button>
  </div>;
}

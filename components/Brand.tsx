import type { ReactNode } from "react";

export function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand${light ? " brand-light" : ""}`} href="/"><span className="brand-mark">w</span><span>wellnest</span></a>;
}

export function Avatar({ initials, tone = "sage" }: { initials: string; tone?: string }) {
  return <span className={`avatar avatar-${tone}`} aria-label={initials}>{initials}</span>;
}

export function Tag({ children, tone = "sage" }: { children: ReactNode; tone?: string }) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}

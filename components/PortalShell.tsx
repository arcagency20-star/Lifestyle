import { Brand } from "@/components/Brand";
import type { ReactNode } from "react";

type NavItem = { label: string; href: string; icon: string };

export function PortalShell({
  eyebrow,
  title,
  active,
  nav,
  children,
  user = "AM",
}: {
  eyebrow: string;
  title: string;
  active: string;
  nav: NavItem[];
  children: ReactNode;
  user?: string;
}) {
  return <div className="portal-layout">
    <aside className="sidebar">
      <Brand />
      <div className="side-eyebrow">{eyebrow}</div>
      <nav className="side-nav" aria-label={`${eyebrow} navigation`}>
        {nav.map(item => <a key={item.label} className={active === item.label ? "nav-link active" : "nav-link"} href={item.href}>
          <span className="nav-icon">{item.icon}</span>{item.label}
        </a>)}
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">✳</span><strong>Need a hand?</strong><p>Our team is here when you need us.</p><a href="mailto:hello@wellnest.example">Get support <span>↗</span></a></div><div className="sidebar-user"><span className="avatar avatar-sage">{user}</span><span><strong>{user === "AM" ? "Alex Morgan" : "Team member"}</strong><small>Account settings</small></span><span className="more">···</span></div></div>
    </aside>
    <main className="portal-main"><header className="portal-topbar"><div className="mobile-brand"><Brand /></div><span className="breadcrumb">{title}</span><div className="top-actions"><button className="icon-button" aria-label="Notifications">♧<i /></button><span className="top-avatar">{user}</span></div></header><div className="portal-content">{children}</div></main>
  </div>;
}

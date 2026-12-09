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
  workerPortal = false,
}: {
  eyebrow: string;
  title: string;
  active: string;
  nav: NavItem[];
  children: ReactNode;
  user?: string;
  workerPortal?: boolean;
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
    <main className="portal-main"><header className="portal-topbar"><div className="mobile-brand"><Brand /></div><span className="breadcrumb">{title}</span><div className="top-actions"><button className="icon-button" aria-label="Notifications">♧<i /></button>{workerPortal && <a className="portal-login-link" href="/team/login">Worker login</a>}<span className="top-avatar">{user}</span></div></header><div className="portal-content">{children}</div>{workerPortal && <footer className="team-footer"><div className="team-footer-brand"><Brand /><span>Thoughtful care starts with thoughtful people.</span></div><div className="team-footer-links"><a href="/team/login">Worker login</a><a href="/worker-apply">Apply to join</a><a className="icons8-credit" href="https://icons8.com" target="_blank" rel="noreferrer">Icons by Icons8</a></div><div className="team-socials" aria-label="Social icons"><span aria-label="Instagram"><img src="https://img.icons8.com/ios-filled/50/ffffff/instagram-new.png" alt="" /></span><span aria-label="Facebook"><img src="https://img.icons8.com/ios-filled/50/ffffff/facebook-new.png" alt="" /></span><span aria-label="LinkedIn"><img src="https://img.icons8.com/ios-filled/50/ffffff/linkedin.png" alt="" /></span></div></footer>}</main>
  </div>;
}

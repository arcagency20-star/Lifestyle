"use client";

import { useState } from "react";
import { Brand } from "@/components/Brand";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return <header className={`site-header${menuOpen ? " site-header-open" : ""}`}>
    <Brand />
    <nav aria-label="Main navigation">
      <a href="#how-it-works" onClick={closeMenu}>How it works</a>
      <a href="#memberships" onClick={closeMenu}>Plans</a>
      <a href="#services" onClick={closeMenu}>Services</a>
    </nav>
    <div className="header-actions">
      <a className="login-link" href="/login">Log in</a>
      <a className="button button-bright button-small" href="/register">Get started <span>↗</span></a>
      <button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? "×" : "☰"}</button>
    </div>
  </header>;
}

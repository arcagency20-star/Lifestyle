import { PortalShell } from "@/components/PortalShell";

export function SectionPlaceholder({
  section,
  title,
  eyebrow,
  active,
  nav,
  user,
}: {
  section: string;
  title: string;
  eyebrow: string;
  active: string;
  nav: { label: string; href: string; icon: string }[];
  user: string;
}) {
  return <PortalShell eyebrow={eyebrow} title={title} active={active} nav={nav} user={user}>
    <div className="welcome-row"><div><div className="eyebrow">{section.toUpperCase()}</div><h1>{title}</h1><p className="muted">This workspace is ready for the next build step.</p></div><a className="button button-dark" href="/">Back to overview <span>↗</span></a></div>
    <section className="panel"><div className="eyebrow">IN PROGRESS</div><h2 className="placeholder-title">{title} workspace</h2><p className="muted">The navigation and page structure are in place. Connect this section to the approved service workflows and data model as implementation continues.</p></section>
  </PortalShell>;
}

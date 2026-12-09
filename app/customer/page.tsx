import { PortalShell } from "@/components/PortalShell";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
import { getPlan } from "@/lib/plans";
import { redirect } from "next/navigation";

const nav = [
  { label: "Overview", href: "/customer", icon: "⌂" },
  { label: "My plan", href: "/customer/plan", icon: "◷" },
  { label: "Appointments", href: "/customer/appointments", icon: "▦" },
  { label: "Messages", href: "/customer/messages", icon: "✉" },
  { label: "Community", href: "/customer/community", icon: "◎" },
  { label: "Resources", href: "/customer/resources", icon: "▤" },
];

export const dynamic = "force-dynamic";

export default async function CustomerPortal() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) redirect("/login?next=/customer");
  const sql = getDatabase();
  const [customer] = await sql`SELECT id, full_name FROM public.customer_profiles WHERE auth_user_id = ${session.user.id} LIMIT 1`;
  const [subscription] = customer ? await sql`SELECT plan_key, status FROM public.membership_subscriptions WHERE customer_id = ${customer.id} ORDER BY created_at DESC LIMIT 1` : [];
  const name = customer?.full_name || session.user.name || session.user.email?.split("@")[0] || "there";
  const firstName = String(name).split(/\\s+/)[0];
  const plan = subscription ? getPlan(subscription.plan_key) : null;
  const initials = String(name).split(/\\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase();

  return <PortalShell eyebrow="YOUR SPACE" title="Your overview" active="Overview" nav={nav} user={initials}>
    <div className="customer-dashboard">
      <div className="customer-dashboard-heading"><div><div className="eyebrow">YOUR WELLNEST SPACE</div><h1>Welcome back, {firstName} <span>✳</span></h1><p>A fresh opportunity to care for yourself, one step at a time.</p></div><a className="customer-primary-link" href="/customer/plan">View my plan ↗</a></div>
      <section className="customer-dashboard-hero"><div><span className="customer-overline">YOUR WELLBEING JOURNEY</span><h2>Progress, not<br/><em>perfection.</em></h2><p>Explore your membership, find practical wellbeing resources and stay connected with the Wellnest community.</p><a href="/customer/resources" className="customer-hero-link">Explore your resources ↗</a></div><div className="customer-hero-art"><span>✳</span><small>MAKE SPACE<br/>FOR YOURSELF</small></div></section>
      <div className="customer-dashboard-grid">
        <a className="customer-dashboard-card" href="/customer/plan"><span className="customer-dashboard-icon">◷</span><small>YOUR MEMBERSHIP</small><h3>{plan?.name || "Choose your plan"}</h3><p>{subscription ? `Status: ${subscription.status.replaceAll("_", " ")}` : "See the plans and choose what works for you."}</p><b>{plan ? "View membership details" : "Explore membership options"} ↗</b></a>
        <a className="customer-dashboard-card" href="/customer/appointments"><span className="customer-dashboard-icon">▦</span><small>SESSIONS</small><h3>Appointments</h3><p>Visit your appointment space and find out how to request a session.</p><b>Open appointments ↗</b></a>
        <a className="customer-dashboard-card" href="/customer/messages"><span className="customer-dashboard-icon">✉</span><small>STAY CONNECTED</small><h3>Talk to our team</h3><p>Find the right way to reach Wellnest when you need support.</p><b>Get in touch ↗</b></a>
        <a className="customer-dashboard-card" href="/customer/community"><span className="customer-dashboard-icon">◎</span><small>TOGETHER IS BETTER</small><h3>Community</h3><p>Share encouragement, ideas and moments with other members.</p><b>Visit community ↗</b></a>
      </div>
      <section className="customer-dashboard-bottom"><div><span className="customer-overline">A GENTLE REMINDER</span><h2>Small steps count.</h2><p>You don't need to change everything today. Choose one helpful action and make it your own.</p></div><a href="/customer/resources">Find a place to start ↗</a></section>
    </div>
  </PortalShell>;
}

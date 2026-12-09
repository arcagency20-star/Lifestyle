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

const titles: Record<string, string> = {
  plan: "My plan",
  appointments: "Appointments",
  messages: "Messages",
  resources: "Resources",
};

const dateLabel = (value?: string | Date | null) => value
  ? new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value))
  : "—";

export const dynamic = "force-dynamic";

export default async function CustomerSection({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.at(-1) ?? "plan";
  const title = titles[key] ?? key.replaceAll("-", " ").replace(/\\b\\w/g, (char) => char.toUpperCase());
  const { data: session } = await getAuth().getSession();
  if (!session?.user) redirect("/login?next=/customer/" + key);

  const sql = getDatabase();
  const [customer] = await sql`SELECT id, full_name FROM public.customer_profiles WHERE auth_user_id = ${session.user.id} LIMIT 1`;
  const [subscription] = customer
    ? await sql`SELECT id, plan_key, status, started_at, created_at FROM public.membership_subscriptions WHERE customer_id = ${customer.id} ORDER BY created_at DESC LIMIT 1`
    : [];
  const payments = customer
    ? await sql`SELECT id, plan_key, amount_kes, status, mpesa_receipt_number, created_at, completed_at FROM public.mpesa_payments WHERE customer_id = ${customer.id} ORDER BY created_at DESC LIMIT 8`
    : [];
  const plan = subscription ? getPlan(subscription.plan_key) : null;
  const name = customer?.full_name || session.user.name || session.user.email?.split("@")[0] || "there";
  const active = key === "plan" ? "My plan" : title;

  return <PortalShell eyebrow="YOUR SPACE" title={title} active={active} nav={nav} user={String(name).split(/\\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase()}>
    <div className="customer-page">
      <div className="customer-page-heading">
        <div><div className="eyebrow">YOUR WELLNEST ACCOUNT</div><h1>{title}</h1><p>Clear information and helpful next steps, all in one place.</p></div>
        <a className="customer-outline-link" href="/customer">← Back to overview</a>
      </div>

      {key === "plan" && <>
        <section className="customer-plan-hero">
          <div><span className="customer-overline">YOUR MEMBERSHIP</span><h2>{plan?.name || "Choose the support that suits you"}</h2><p>{plan?.summary || "Explore the Wellnest plans and choose a starting point for your wellbeing journey."}</p></div>
          <div className="customer-plan-price">{plan ? <><strong>{plan.priceKes === 0 ? "Free" : `KSh ${plan.priceKes.toLocaleString("en-KE")}`}</strong><span>{plan.priceKes === 0 ? "trial plan" : "per month"}</span></> : <a href="/#memberships">Explore plans ↗</a>}</div>
        </section>
        <div className="customer-info-grid">
          <article className="customer-info-card"><span>MEMBERSHIP STATUS</span><strong className="customer-status">{subscription?.status ? subscription.status.replaceAll("_", " ") : "No plan selected"}</strong><small>{subscription ? `Created ${dateLabel(subscription.created_at)}` : "Your plan will appear here after you choose one."}</small></article>
          <article className="customer-info-card"><span>MEMBER SINCE</span><strong>{subscription?.started_at ? dateLabel(subscription.started_at) : "Not started yet"}</strong><small>Based on your membership record</small></article>
          <article className="customer-info-card"><span>ACCOUNT NAME</span><strong>{name}</strong><small>{session.user.email || "Your Wellnest account"}</small></article>
        </div>
        <section className="customer-content-card"><div className="customer-card-heading"><div><span className="eyebrow">WHAT'S INCLUDED</span><h2>Your plan benefits</h2></div>{plan && <span className="customer-plan-pill">{plan.name}</span>}</div>
          {plan ? <div className="customer-benefit-grid">{plan.features.map((feature: string) => <div className="customer-benefit" key={feature}><span>✓</span>{feature}</div>)}</div> : <p className="customer-muted">Choose a membership to see the features available to you.</p>}
          <a className="customer-action-link" href="/#memberships">{plan ? "Compare membership options" : "View membership options"} ↗</a>
        </section>
        <section className="customer-content-card"><div className="customer-card-heading"><div><span className="eyebrow">PAYMENTS</span><h2>Recent payment activity</h2></div></div>
          {payments.length ? <div className="customer-payment-list">{payments.map((payment: any) => <div className="customer-payment-row" key={payment.id}><div><strong>{getPlan(payment.plan_key)?.name || payment.plan_key} membership</strong><small>{dateLabel(payment.created_at)}{payment.mpesa_receipt_number ? ` · Receipt ${payment.mpesa_receipt_number}` : ""}</small></div><strong>KSh {Number(payment.amount_kes).toLocaleString("en-KE")}</strong><span className={payment.status === "completed" ? "payment-state paid" : "payment-state"}>{payment.status}</span></div>)}</div> : <div className="customer-empty-inline"><span>↗</span><div><strong>No payments to show yet</strong><p>Your completed and pending M-Pesa payments will appear here.</p></div></div>}
        </section>
      </>}

      {key === "appointments" && <section className="customer-feature-hero"><div className="customer-feature-icon">▦</div><span className="customer-overline">YOUR SESSIONS</span><h2>Make time for your wellbeing.</h2><p>Your upcoming and past appointments will be shown here once appointment booking is connected to your account.</p><div className="customer-feature-note"><strong>Booking is not available in the portal yet.</strong><span>We’re preparing the appointment workflow so you can book a session, see your practitioner and manage changes in one place.</span></div><a className="customer-primary-link" href="mailto:hello@wellnest.example?subject=Wellnest%20appointment%20request">Request an appointment by email ↗</a></section>}

      {key === "messages" && <section className="customer-feature-hero"><div className="customer-feature-icon">✉</div><span className="customer-overline">YOUR CONVERSATIONS</span><h2>A little support goes a long way.</h2><p>This space is being prepared for private conversations with the Wellnest team. When messaging is enabled, your replies and updates will be kept together here.</p><div className="customer-feature-note"><strong>Need help right now?</strong><span>Reach the team directly while in-app messaging is being built.</span></div><a className="customer-primary-link" href="mailto:hello@wellnest.example?subject=Wellnest%20support">Contact the Wellnest team ↗</a></section>}

      {key === "resources" && <><section className="customer-resources-intro"><span className="customer-overline">THE WELLNEST LIBRARY</span><h2>Small ideas. Steadier habits.</h2><p>Practical starting points for movement, nutrition and everyday wellbeing. Go at your own pace and choose what feels manageable.</p></section><div className="customer-resource-grid">
        <article className="customer-resource-card resource-move"><span>01 · MOVEMENT</span><div className="resource-symbol">↗</div><h3>Make movement feel doable</h3><p>Start with a comfortable ten-minute walk, gentle stretching or a short movement break. Build gradually and listen to your body.</p><a href="https://www.who.int/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noreferrer">Explore movement guidance ↗</a></article>
        <article className="customer-resource-card resource-food"><span>02 · NUTRITION</span><div className="resource-symbol">✳</div><h3>Build a balanced plate</h3><p>Include a variety of vegetables and fruit, nourishing staples and a protein source. Consistency matters more than perfection.</p><a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer">Explore healthy eating ↗</a></article>
        <article className="customer-resource-card resource-mind"><span>03 · MINDFULNESS</span><div className="resource-symbol">♡</div><h3>Pause and check in</h3><p>Take a quiet minute to notice how you feel. A slow breath, a short journal note or stepping outside can create space in a busy day.</p><a href="https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/" target="_blank" rel="noreferrer">Explore mindfulness ↗</a></article>
      </div><div className="customer-resource-disclaimer">These resources are general educational information, not a substitute for individual medical advice or care.</div></>}
    </div>
  </PortalShell>;
}

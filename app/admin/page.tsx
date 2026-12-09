import { PortalShell } from "@/components/PortalShell";
import { requireAppRole } from "@/lib/authorization";
import { getDatabase } from "@/lib/database";

export const dynamic = "force-dynamic";
const nav = [
  { label: "Overview", href: "/admin", icon: "⌂" },
  { label: "Customers", href: "/admin/customers", icon: "♙" },
  { label: "Team", href: "/admin/team", icon: "♧" },
];

export default async function AdminCRM() {
  await requireAppRole(["admin"]);
  const sql = getDatabase();
  const [customerRows, membershipRows, pendingRows, paymentRows, recentCustomers] = await Promise.all([
    sql`SELECT count(*)::int AS total FROM public.customer_profiles`,
    sql`SELECT count(*) FILTER (WHERE status = 'active')::int AS active, count(*) FILTER (WHERE status = 'pending')::int AS pending FROM public.membership_subscriptions`,
    sql`SELECT count(*)::int AS total FROM public.worker_applications WHERE review_status = 'pending'`,
    sql`SELECT count(*)::int AS total FROM public.mpesa_payments WHERE status = 'paid'`,
    sql`SELECT c.id, c.full_name, c.created_at, m.plan_key, m.status AS membership_status FROM public.customer_profiles c LEFT JOIN LATERAL (SELECT plan_key, status FROM public.membership_subscriptions WHERE customer_id = c.id ORDER BY created_at DESC LIMIT 1) m ON true ORDER BY c.created_at DESC LIMIT 5`
  ]);
  const customers = customerRows[0]?.total ?? 0;
  const active = membershipRows[0]?.active ?? 0;
  const pendingMemberships = membershipRows[0]?.pending ?? 0;
  const pendingWorkers = pendingRows[0]?.total ?? 0;
  const paidPayments = paymentRows[0]?.total ?? 0;

  return <PortalShell eyebrow="ADMINISTRATION" title="CRM overview" active="Overview" nav={nav} user="AD">
    <div className="crm-page-heading"><div><span className="crm-eyebrow">LIFESTYLE OPERATIONS</span><h1>CRM overview</h1><p>Live customer, membership and team onboarding activity.</p></div></div>
    <div className="crm-stats">
      <div><span>Registered customers</span><strong>{customers}</strong></div>
      <div><span>Active memberships</span><strong>{active}</strong></div>
      <div><span>Pending memberships</span><strong>{pendingMemberships}</strong></div>
      <div><span>Pending worker applications</span><strong>{pendingWorkers}</strong></div>
      <div><span>Paid M-Pesa payments</span><strong>{paidPayments}</strong></div>
    </div>
    <div className="crm-dashboard-grid">
      <section className="crm-panel"><div className="crm-panel-heading"><div><span className="crm-eyebrow">CUSTOMER RELATIONSHIPS</span><h2>Recently registered</h2><p>Latest customer records from the database.</p></div><a className="crm-text-link" href="/admin/customers">View all customers ↗</a></div>
        {recentCustomers.length ? <div className="crm-recent-list">{recentCustomers.map((customer: any) => <div className="crm-recent-row" key={customer.id}><div><strong>{customer.full_name}</strong><small>Joined {new Date(customer.created_at).toLocaleDateString()}</small></div><span className={"crm-status " + (customer.membership_status || "none")}>{customer.membership_status || "No membership"}</span></div>)}</div> : <div className="crm-empty"><strong>No customers yet</strong><p>New registrations will appear here.</p></div>}
      </section>
      <section className="crm-panel"><div className="crm-panel-heading"><div><span className="crm-eyebrow">PEOPLE & ACCESS</span><h2>Worker onboarding</h2><p>Review applications and grant portal access.</p></div></div><div className="crm-highlight-number">{pendingWorkers}<span>pending applications</span></div><a className="crm-link-button" href="/admin/team">Open team management ↗</a></section>
    </div>
  </PortalShell>;
}

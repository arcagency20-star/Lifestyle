import { PortalShell } from "@/components/PortalShell";
import { requireAppRole } from "@/lib/authorization";
import { getDatabase } from "@/lib/database";

export const dynamic = "force-dynamic";
const nav = [
  { label: "Overview", href: "/admin", icon: "⌂" },
  { label: "Customers", href: "/admin/customers", icon: "♙" },
  { label: "Team", href: "/admin/team", icon: "♧" },
];

export default async function AdminCustomersPage() {
  await requireAppRole(["admin"]);
  const sql = getDatabase();
  const customers = await sql`
    SELECT c.id, c.full_name, c.created_at, m.plan_key, m.status AS membership_status, m.started_at
    FROM public.customer_profiles c
    LEFT JOIN LATERAL (
      SELECT plan_key, status, started_at FROM public.membership_subscriptions
      WHERE customer_id = c.id ORDER BY created_at DESC LIMIT 1
    ) m ON true
    ORDER BY c.created_at DESC LIMIT 200
  `;
  return <PortalShell eyebrow="ADMINISTRATION" title="Customer directory" active="Customers" nav={nav} user="AD">
    <div className="crm-page-heading"><div><span className="crm-eyebrow">CUSTOMER RELATIONSHIPS</span><h1>Customers</h1><p>A live directory of registered customers and their latest membership.</p></div><span className="crm-count">{customers.length} records</span></div>
    <section className="crm-panel">
      <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Customer</th><th>Membership</th><th>Status</th><th>Joined</th><th>Customer reference</th></tr></thead><tbody>
        {customers.map((customer: any) => <tr key={customer.id}>
          <td><strong>{customer.full_name}</strong></td>
          <td>{customer.plan_key ? customer.plan_key.replaceAll("-", " ") : "No membership"}</td>
          <td><span className={"crm-status " + (customer.membership_status || "none")}>{customer.membership_status || "not started"}</span></td>
          <td>{new Date(customer.created_at).toLocaleDateString()}</td>
          <td><code>{String(customer.id).slice(0, 8).toUpperCase()}</code></td>
        </tr>)}
        {customers.length === 0 && <tr><td colSpan={5} className="crm-empty-cell">No customer profiles have been registered yet.</td></tr>}
      </tbody></table></div>
    </section>
  </PortalShell>;
}

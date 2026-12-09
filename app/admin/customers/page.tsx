import { PortalShell } from "@/components/PortalShell";
import { CustomerDirectory } from "@/components/CustomerDirectory";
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
    SELECT c.id, c.full_name, c.created_at, m.plan_key, m.status AS membership_status
    FROM public.customer_profiles c
    LEFT JOIN LATERAL (
      SELECT plan_key, status FROM public.membership_subscriptions
      WHERE customer_id = c.id ORDER BY created_at DESC LIMIT 1
    ) m ON true
    ORDER BY c.created_at DESC LIMIT 200
  `;
  return <PortalShell eyebrow="ADMINISTRATION" title="Customer directory" active="Customers" nav={nav} user="AD">
    <div className="crm-page-heading"><div><span className="crm-eyebrow">CUSTOMER RELATIONSHIPS</span><h1>Customers</h1><p>A live directory of registered customers and their latest membership.</p></div></div>
    <CustomerDirectory customers={customers as any} />
  </PortalShell>;
}

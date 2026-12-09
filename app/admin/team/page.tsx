import { PortalShell } from "@/components/PortalShell";
import { AdminReviewQueue } from "@/components/AdminReviewQueue";
import { requireAppRole } from "@/lib/authorization";
import { getDatabase } from "@/lib/database";

export const dynamic = "force-dynamic";
const nav = [
  { label: "Overview", href: "/admin", icon: "⌂" },
  { label: "Customers", href: "/admin/customers", icon: "♙" },
  { label: "Team", href: "/admin/team", icon: "♧" },
];

export default async function AdminTeamPage() {
  await requireAppRole(["admin"]);
  const sql = getDatabase();
  const [applications, team] = await Promise.all([
    sql`SELECT id, auth_user_id, full_name, email, phone, specialty, biography, qualifications, years_experience, website_url, review_status, submitted_at FROM public.worker_applications ORDER BY CASE review_status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, submitted_at DESC LIMIT 200`,
    sql`SELECT count(*)::int AS total, count(*) FILTER (WHERE is_active)::int AS active FROM public.team_members`
  ]);
  const summary = team[0] ?? { total: 0, active: 0 };
  return <PortalShell eyebrow="ADMINISTRATION" title="Team & applications" active="Team" nav={nav} user="AD">
    <div className="crm-page-heading"><div><span className="crm-eyebrow">PEOPLE & ACCESS</span><h1>Team management</h1><p>Review professional applications and manage who can access the worker portal.</p></div></div>
    <div className="crm-stats"><div><span>Team members</span><strong>{summary.total}</strong></div><div><span>Active workers</span><strong>{summary.active}</strong></div><div><span>Pending applications</span><strong>{applications.filter((a: any) => a.review_status === "pending").length}</strong></div></div>
    <AdminReviewQueue initialApplications={applications as any} />
  </PortalShell>;
}

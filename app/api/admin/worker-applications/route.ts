import { NextResponse } from "next/server";
import { getCurrentAuthorizedUser } from "@/lib/authorization";
import { getDatabase } from "@/lib/database";

async function getAdmin() {
  const user = await getCurrentAuthorizedUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  if (user.role !== "admin") return { response: NextResponse.json({ error: "Administrator access required." }, { status: 403 }) };
  return { user };
}

export async function GET() {
  try {
    const auth = await getAdmin();
    if ("response" in auth) return auth.response;
    const sql = getDatabase();
    const applications = await sql`
      SELECT id, auth_user_id, full_name, email, phone, specialty,
        biography, qualifications, years_experience, website_url,
        review_status, submitted_at, reviewed_at
      FROM public.worker_applications
      ORDER BY CASE review_status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
        submitted_at DESC LIMIT 200
    `;
    return NextResponse.json({ applications });
  } catch (error) {
    console.error("Worker application queue failed", error);
    return NextResponse.json({ error: "Unable to load applications." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAdmin();
    if ("response" in auth) return auth.response;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const { id, status } = body as { id?: unknown; status?: unknown };
    if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !["approved", "rejected"].includes(String(status))) {
      return NextResponse.json({ error: "Choose a valid application and decision." }, { status: 400 });
    }
    const sql = getDatabase();
    if (status === "approved") {
      const [result] = await sql`
        WITH approved AS (
          UPDATE public.worker_applications
          SET review_status = 'approved', reviewed_at = now()
          WHERE id = ${id} AND review_status = 'pending' AND auth_user_id IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.auth_user_id = worker_applications.auth_user_id AND r.role = 'admin')
          RETURNING auth_user_id
        ), member AS (
          INSERT INTO public.team_members (auth_user_id, is_active, approved_at)
          SELECT auth_user_id, true, now() FROM approved
          ON CONFLICT (auth_user_id) DO UPDATE SET is_active = true, approved_at = now()
          RETURNING auth_user_id
        ), assigned AS (
          INSERT INTO public.user_roles (auth_user_id, role, assigned_by)
          SELECT auth_user_id, 'worker', ${auth.user.userId} FROM member
          ON CONFLICT (auth_user_id) DO UPDATE
            SET role = 'worker', assigned_by = EXCLUDED.assigned_by
            WHERE public.user_roles.role <> 'admin'
          RETURNING auth_user_id
        )
        SELECT (SELECT count(*) FROM approved)::int AS approved_count,
          (SELECT count(*) FROM assigned)::int AS assigned_count
      `;
      if (!result?.approved_count) return NextResponse.json({ error: "This application is not pending or is not linked to a signed-in account. Link the applicant's account before approving." }, { status: 409 });
      if (!result?.assigned_count) return NextResponse.json({ error: "This account already has administrator access. Its role was not changed." }, { status: 409 });
      return NextResponse.json({ ok: true, status: "approved", roleAssigned: true });
    }
    const [application] = await sql`
      UPDATE public.worker_applications SET review_status = 'rejected', reviewed_at = now()
      WHERE id = ${id} AND review_status = 'pending' RETURNING id
    `;
    if (!application) return NextResponse.json({ error: "Application not found or already reviewed." }, { status: 404 });
    return NextResponse.json({ ok: true, status: "rejected" });
  } catch (error) {
    console.error("Worker application review failed", error);
    return NextResponse.json({ error: "Unable to update this application." }, { status: 500 });
  }
}

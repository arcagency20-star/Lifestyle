import { NextResponse } from "next/server";
import { getCurrentAuthorizedUser } from "@/lib/authorization";
import { getDatabase } from "@/lib/database";

export async function GET(request: Request) {
  try {
    const user = await getCurrentAuthorizedUser();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (user.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("q") ?? "").trim().slice(0, 100);
    const sql = getDatabase();
    const customers = await sql`
      SELECT c.id, c.full_name, c.created_at,
        m.plan_key, m.status AS membership_status, m.started_at
      FROM public.customer_profiles c
      LEFT JOIN LATERAL (
        SELECT plan_key, status, started_at
        FROM public.membership_subscriptions
        WHERE customer_id = c.id
        ORDER BY created_at DESC LIMIT 1
      ) m ON true
      WHERE ${search} = '' OR c.full_name ILIKE ${'%' + search + '%'}
      ORDER BY c.created_at DESC LIMIT 200
    `;
    return NextResponse.json({ customers });
  } catch (error) {
    console.error("Admin customer directory failed", error);
    return NextResponse.json({ error: "Unable to load customers." }, { status: 500 });
  }
}

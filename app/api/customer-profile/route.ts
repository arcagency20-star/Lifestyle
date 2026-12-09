import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

const planKeys = new Set(["free-trial", "plus", "ultra"]);

export async function POST(request: Request) {
  try {
    const { data: session } = await getAuth().getSession();
    if (!session?.user) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const { fullName, planKey } = body as { fullName?: unknown; planKey?: unknown };
    if (typeof fullName !== "string" || fullName.trim().length < 2 || fullName.length > 120 || typeof planKey !== "string" || !planKeys.has(planKey)) {
      return NextResponse.json({ error: "Enter your name and choose a valid membership." }, { status: 400 });
    }
    const sql = getDatabase();
    const [profile] = await sql`INSERT INTO public.customer_profiles (auth_user_id, full_name)
      VALUES (${session.user.id}, ${fullName.trim()})
      ON CONFLICT (auth_user_id) DO UPDATE SET full_name = EXCLUDED.full_name, updated_at = now()
      RETURNING id`;
    // Public registration may create a customer role only. Existing elevated
    // roles are preserved and cannot be overwritten by this endpoint.
    await sql`INSERT INTO public.user_roles (auth_user_id, role)
      VALUES (${session.user.id}, 'customer')
      ON CONFLICT (auth_user_id) DO NOTHING`;
    const status = planKey === "free-trial" ? "active" : "pending";
    const startedAt = planKey === "free-trial" ? new Date() : null;
    await sql`INSERT INTO public.membership_subscriptions (customer_id, plan_key, status, started_at)
      VALUES (${profile.id}, ${planKey}, ${status}, ${startedAt})
      ON CONFLICT (customer_id) WHERE status IN ('pending', 'active')
      DO UPDATE SET plan_key = EXCLUDED.plan_key, status = EXCLUDED.status, started_at = EXCLUDED.started_at`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Customer profile save failed", error);
    return NextResponse.json({ error: "We couldn't save your account details. Please try again." }, { status: 503 });
  }
}

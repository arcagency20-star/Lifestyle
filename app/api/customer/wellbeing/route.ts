import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function customerContext() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return null;
  const sql = getDatabase();
  const [customer] = await sql`SELECT id, full_name FROM public.customer_profiles WHERE auth_user_id = ${session.user.id} LIMIT 1`;
  return customer ? { customer, userId: session.user.id } : null;
}

export async function GET() {
  try {
    const context = await customerContext();
    if (!context) return NextResponse.json({ error: "Sign in with a customer account to continue." }, { status: 401 });
    const sql = getDatabase();
    const [slots, appointments, habits, practitioners] = await Promise.all([
      sql`SELECT a.id, a.starts_at, a.ends_at, a.session_type, w.full_name AS practitioner_name, w.specialty, w.biography
        FROM public.worker_availability a
        JOIN public.worker_applications w ON w.auth_user_id = a.worker_user_id
        WHERE a.status = 'open' AND a.starts_at > now() AND w.review_status = 'approved'
        AND lower(w.specialty) LIKE '%psych%'
        ORDER BY a.starts_at ASC LIMIT 80`,
      sql`SELECT b.id,b.status,b.session_type,b.meeting_url,a.starts_at,a.ends_at,w.full_name AS practitioner_name,w.specialty
        FROM public.customer_appointments b
        JOIN public.worker_availability a ON a.id=b.availability_id
        JOIN public.worker_applications w ON w.auth_user_id=b.worker_user_id
        WHERE b.customer_id=${context.customer.id} ORDER BY a.starts_at DESC LIMIT 30`,
      sql`SELECT habit_key,log_date,completed FROM public.customer_habit_logs
        WHERE customer_id=${context.customer.id} AND log_date >= CURRENT_DATE - 20 ORDER BY log_date ASC`,
      sql`SELECT DISTINCT w.auth_user_id,w.full_name,w.specialty,w.biography,w.years_experience
        FROM public.worker_applications w JOIN public.team_members t ON t.auth_user_id=w.auth_user_id
        WHERE w.review_status='approved' AND t.is_active=true AND lower(w.specialty) LIKE '%psych%'
        ORDER BY w.full_name ASC`
    ]);
    return NextResponse.json({ slots, appointments, habits, practitioners }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer wellbeing fetch failed", error);
    return NextResponse.json({ error: "Unable to load your wellbeing schedule." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const context = await customerContext();
    if (!context) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
    const payload = await request.json();
    const sql = getDatabase();
    if (payload.action === "book") {
      if (typeof payload.slotId !== "string") return NextResponse.json({ error: "Choose an available appointment slot." }, { status: 400 });
      const [booking] = await sql`WITH chosen AS (
        UPDATE public.worker_availability SET status='booked'
        WHERE id=${payload.slotId} AND status='open' AND starts_at > now()
        RETURNING id,worker_user_id,session_type
      )
      INSERT INTO public.customer_appointments(customer_id,availability_id,worker_user_id,session_type)
      SELECT ${context.customer.id},id,worker_user_id,session_type FROM chosen
      RETURNING id`;
      if (!booking) return NextResponse.json({ error: "That time is no longer available. Refresh and choose another slot." }, { status: 409 });
      return NextResponse.json({ ok: true, appointmentId: booking.id }, { status: 201 });
    }
    if (payload.action === "habit") {
      const allowed = ["movement","mindfulness","nutrition","sleep","water"];
      if (!allowed.includes(payload.habitKey)) return NextResponse.json({ error: "Choose a valid wellbeing habit." }, { status: 400 });
      const [log] = await sql`INSERT INTO public.customer_habit_logs(customer_id,habit_key,log_date,completed)
        VALUES(${context.customer.id},${payload.habitKey},CURRENT_DATE,TRUE)
        ON CONFLICT(customer_id,habit_key,log_date) DO UPDATE SET completed=NOT public.customer_habit_logs.completed,updated_at=now()
        RETURNING habit_key,log_date,completed`;
      return NextResponse.json({ habit: log });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("Customer wellbeing update failed", error);
    return NextResponse.json({ error: "We couldn't save that change. Please try again." }, { status: 503 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function workerContext() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return null;
  const sql = getDatabase();
  const [worker] = await sql`SELECT t.auth_user_id,w.full_name,w.specialty FROM public.team_members t
    JOIN public.worker_applications w ON w.auth_user_id=t.auth_user_id
    WHERE t.auth_user_id=${session.user.id} AND t.is_active=true AND w.review_status='approved' LIMIT 1`;
  return worker || null;
}

export async function GET() {
  try {
    const worker = await workerContext();
    if (!worker) return NextResponse.json({ error: "Active approved worker access is required." }, { status: 403 });
    const sql = getDatabase();
    const slots = await sql`SELECT a.id,a.starts_at,a.ends_at,a.session_type,a.status,b.id AS appointment_id,b.status AS appointment_status,b.meeting_url,c.full_name AS customer_name
      FROM public.worker_availability a
      LEFT JOIN public.customer_appointments b ON b.availability_id=a.id
      LEFT JOIN public.customer_profiles c ON c.id=b.customer_id
      WHERE a.worker_user_id=${worker.auth_user_id} AND a.starts_at > now() - interval '30 days'
      ORDER BY a.starts_at ASC LIMIT 100`;
    return NextResponse.json({ worker, slots });
  } catch (error) {
    console.error("Worker schedule fetch failed", error);
    return NextResponse.json({ error: "Unable to load your schedule." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const worker = await workerContext();
    if (!worker) return NextResponse.json({ error: "Active approved worker access is required." }, { status: 403 });
    const payload = await request.json();
    const sql = getDatabase();
    if (payload.action === "availability") {
      const start = new Date(payload.startsAt);
      if (!Number.isFinite(start.getTime()) || start.getTime() < Date.now() + 10 * 60 * 1000 || start.getTime() > Date.now() + 90 * 86400000) {
        return NextResponse.json({ error: "Choose a future time within the next 90 days." }, { status: 400 });
      }
      const end = new Date(start.getTime() + 45 * 60000);
      const mode = payload.sessionType === "in_person" ? "in_person" : "online";
      const [slot] = await sql`INSERT INTO public.worker_availability(worker_user_id,starts_at,ends_at,session_type)
        VALUES(${worker.auth_user_id},${start.toISOString()},${end.toISOString()},${mode})
        ON CONFLICT(worker_user_id,starts_at) DO NOTHING RETURNING id`;
      if (!slot) return NextResponse.json({ error: "You already have a slot starting at that time." }, { status: 409 });
      return NextResponse.json({ ok: true, id: slot.id }, { status: 201 });
    }
    if (payload.action === "meeting-link") {
      if (typeof payload.appointmentId !== "string" || typeof payload.meetingUrl !== "string") return NextResponse.json({ error: "Appointment and meeting link are required." }, { status: 400 });
      let url: URL;
      try { url = new URL(payload.meetingUrl); } catch { return NextResponse.json({ error: "Enter a valid meeting URL." }, { status: 400 }); }
      if (url.protocol !== "https:") return NextResponse.json({ error: "Meeting links must use HTTPS." }, { status: 400 });
      const [updated] = await sql`UPDATE public.customer_appointments SET meeting_url=${url.toString()},updated_at=now()
        WHERE id=${payload.appointmentId} AND worker_user_id=${worker.auth_user_id} AND status='booked' RETURNING id`;
      if (!updated) return NextResponse.json({ error: "Appointment not found or no longer active." }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("Worker schedule update failed", error);
    return NextResponse.json({ error: "We couldn't save that schedule update." }, { status: 503 });
  }
}

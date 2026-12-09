import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/database";
import { getAuth } from "@/lib/auth";

const specialties: Record<string, string> = {
  "Fitness instructor": "fitness_coach",
  Nutritionist: "nutritionist",
  Psychologist: "psychologist",
  "Other wellbeing professional": "other",
};

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const fullName = typeof data.fullName === "string" ? data.fullName.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const phone = typeof data.phone === "string" ? data.phone.trim() : "";
    const role = typeof data.role === "string" ? specialties[data.role] : undefined;
    const qualifications = typeof data.qualifications === "string" ? data.qualifications.trim() : "";
    const experience = typeof data.experience === "string" ? data.experience.trim() : "";
    if (fullName.length < 2 || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 40 || !role || qualifications.length < 2 || qualifications.length > 3000 || experience.length > 3000 || data.consent !== true) {
      return NextResponse.json({ error: "Check your details and consent before submitting." }, { status: 400 });
    }
    const sql = getDatabase();
    const { data: session } = await getAuth().getSession();
    const authUserId = session?.user?.id ?? null;
    const [application] = await sql`INSERT INTO public.worker_applications
      (auth_user_id, full_name, email, phone, specialty, biography, qualifications, consented_at)
      VALUES (${authUserId}, ${fullName}, ${email}, ${phone || null}, ${role}, ${experience || null}, ${[qualifications]}, now())
      RETURNING id, review_status, submitted_at`;
    return NextResponse.json({ ok: true, application }, { status: 201 });
  } catch (error) {
    console.error("Worker application save failed", error);
    return NextResponse.json({ error: "We couldn't submit your application. Please try again." }, { status: 503 });
  }
}

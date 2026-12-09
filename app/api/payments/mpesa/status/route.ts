import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { data: session } = await getAuth().getSession();
    if (!session?.user) return NextResponse.json({ error: "Sign in to check payment status." }, { status: 401 });
    const checkoutRequestId = new URL(request.url).searchParams.get("checkoutRequestId");
    if (!checkoutRequestId || checkoutRequestId.length > 200) return NextResponse.json({ error: "Payment reference is missing." }, { status: 400 });
    const sql = getDatabase();
    const [payment] = await sql`SELECT p.status, p.amount_kes, p.mpesa_receipt_number
      FROM public.mpesa_payments p JOIN public.customer_profiles c ON c.id = p.customer_id
      WHERE p.checkout_request_id = ${checkoutRequestId} AND c.auth_user_id = ${session.user.id} LIMIT 1`;
    if (!payment) return NextResponse.json({ error: "Payment was not found." }, { status: 404 });
    return NextResponse.json({ status: payment.status, amountKes: payment.amount_kes, receipt: payment.mpesa_receipt_number }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to check payment status." }, { status: 503 });
  }
}

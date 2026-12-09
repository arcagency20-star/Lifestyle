import { NextResponse } from "next/server";
import { hasValidCallbackToken } from "@/lib/mpesa";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CallbackItem = { Name?: unknown; Value?: unknown };
type StkCallback = { CheckoutRequestID?: unknown; ResultCode?: unknown; ResultDesc?: unknown; CallbackMetadata?: { Item?: CallbackItem[] } };

export async function POST(request: Request) {
  if (!hasValidCallbackToken(new URL(request.url).searchParams.get("token"), process.env.MPESA_CALLBACK_TOKEN)) {
    return NextResponse.json({ error: "Callback not authorized." }, { status: 401 });
  }
  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 32_000) return NextResponse.json({ error: "Callback payload too large." }, { status: 413 });
    payload = JSON.parse(raw);
  } catch { return NextResponse.json({ error: "Invalid callback payload." }, { status: 400 }); }

  const callback = (payload as { Body?: { stkCallback?: StkCallback } } | null)?.Body?.stkCallback;
  if (!callback || typeof callback.CheckoutRequestID !== "string" || typeof callback.ResultCode !== "number") return NextResponse.json({ error: "Invalid callback payload." }, { status: 400 });

  try {
    const sql = getDatabase();
    if (callback.ResultCode !== 0) {
      await sql`UPDATE public.mpesa_payments SET status = 'failed', result_code = ${callback.ResultCode}, result_description = ${typeof callback.ResultDesc === "string" ? callback.ResultDesc.slice(0, 500) : "Payment was not completed."}, updated_at = now(), completed_at = now()
        WHERE checkout_request_id = ${callback.CheckoutRequestID} AND status = 'pending'`;
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback received." });
    }

    const items = callback.CallbackMetadata?.Item;
    if (!Array.isArray(items)) return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback received." });
    const read = (name: string) => items.find(item => item?.Name === name)?.Value;
    const amount = read("Amount");
    const receipt = read("MpesaReceiptNumber");
    const phone = read("PhoneNumber");
    if (typeof amount !== "number" || typeof receipt !== "string" || typeof phone !== "number") return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback received." });

    const [updatedPayment] = await sql`UPDATE public.mpesa_payments SET status = 'paid', mpesa_receipt_number = ${receipt.slice(0, 32)}, result_code = 0, result_description = 'Payment confirmed by M-Pesa sandbox callback', updated_at = now(), completed_at = now()
      WHERE checkout_request_id = ${callback.CheckoutRequestID} AND amount_kes = ${amount} AND phone_number = ${String(phone)} AND status = 'pending'
      RETURNING subscription_id`;
    const [confirmedPayment] = updatedPayment ? [updatedPayment] : await sql`SELECT subscription_id FROM public.mpesa_payments
      WHERE checkout_request_id = ${callback.CheckoutRequestID} AND amount_kes = ${amount} AND phone_number = ${String(phone)} AND status = 'paid' LIMIT 1`;
    if (confirmedPayment) await sql`UPDATE public.membership_subscriptions SET status = 'active', started_at = COALESCE(started_at, now())
      WHERE id = ${confirmedPayment.subscription_id} AND status = 'pending'`;
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback received." });
  } catch {
    return NextResponse.json({ error: "Payment callback could not be processed." }, { status: 503 });
  }
}

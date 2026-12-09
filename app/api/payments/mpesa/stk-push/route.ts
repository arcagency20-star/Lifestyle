import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
import { getPlan } from "@/lib/plans";
import { getMpesaAccessToken, getMpesaConfig, normalizeKenyanPhone, requestStkPush } from "@/lib/mpesa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { data: session } = await getAuth().getSession();
    if (!session?.user) return NextResponse.json({ error: "Sign in before starting checkout." }, { status: 401 });
    const body: unknown = await request.json();
    const planKey = body && typeof body === "object" ? (body as { planKey?: unknown }).planKey : null;
    const phoneInput = body && typeof body === "object" ? (body as { phone?: unknown }).phone : null;
    if (typeof planKey !== "string" || typeof phoneInput !== "string") return NextResponse.json({ error: "Choose a plan and enter your M-Pesa phone number." }, { status: 400 });
    const plan = getPlan(planKey);
    if (!plan || plan.priceKes <= 0) return NextResponse.json({ error: "Select a paid plan to continue to checkout." }, { status: 400 });
    const phone = normalizeKenyanPhone(phoneInput);
    if (!phone) return NextResponse.json({ error: "Enter a valid Kenyan phone number, such as 0712 345 678." }, { status: 400 });

    const config = getMpesaConfig();
    const sql = getDatabase();
    const [subscription] = await sql`SELECT s.id AS subscription_id, c.id AS customer_id
      FROM public.customer_profiles c
      JOIN public.membership_subscriptions s ON s.customer_id = c.id
      WHERE c.auth_user_id = ${session.user.id} AND s.plan_key = ${plan.id} AND s.status = 'pending'
      ORDER BY s.created_at DESC LIMIT 1`;
    if (!subscription) return NextResponse.json({ error: "Your selected plan is not ready for payment. Return to your account and choose it again." }, { status: 409 });

    const [existing] = await sql`SELECT checkout_request_id FROM public.mpesa_payments
      WHERE subscription_id = ${subscription.subscription_id} AND status = 'pending'
        AND checkout_request_id IS NOT NULL AND created_at > now() - interval '5 minutes'
      ORDER BY created_at DESC LIMIT 1`;
    if (existing?.checkout_request_id) return NextResponse.json({ checkoutRequestId: existing.checkout_request_id, message: "A payment prompt is already in progress. Check your phone." }, { status: 202 });

    const [attempt] = await sql`INSERT INTO public.mpesa_payments
      (customer_id, subscription_id, plan_key, amount_kes, phone_number)
      VALUES (${subscription.customer_id}, ${subscription.subscription_id}, ${plan.id}, ${plan.priceKes}, ${phone})
      RETURNING id`;

    const accessToken = await getMpesaAccessToken(config.consumerKey, config.consumerSecret);
    const stk = await requestStkPush({ token: accessToken, shortcode: config.shortcode, passkey: config.passkey, callbackUrl: config.callbackUrl, phone, amountKes: plan.priceKes });
    await sql`UPDATE public.mpesa_payments SET checkout_request_id = ${stk.checkoutRequestId}, merchant_request_id = ${stk.merchantRequestId}, updated_at = now()
      WHERE id = ${attempt.id}`;
    return NextResponse.json({ checkoutRequestId: stk.checkoutRequestId, message: stk.message }, { status: 202, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start M-Pesa checkout.";
    const expectedConfigError = message.includes("not configured") || message.includes("must use HTTPS") || message.includes("at least 32 characters");
    if (expectedConfigError) return NextResponse.json({ error: message }, { status: 503 });
    console.error("M-Pesa STK Push initiation failed", message);
    return NextResponse.json({ error: "We could not start the M-Pesa prompt. Please check your number and try again." }, { status: 502 });
  }
}

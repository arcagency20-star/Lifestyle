import { Brand } from "@/components/Brand";
import { MpesaCheckoutForm } from "@/components/MpesaCheckoutForm";
import { getPlan } from "@/lib/plans";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: planParam } = await searchParams;
  const plan = getPlan(planParam || "");
  if (!plan || plan.priceKes === 0) return <main className="checkout-page"><Brand /><section className="checkout-card"><span className="checkout-step">WELLNEST MEMBERSHIP</span><h1>Choose a paid plan to continue</h1><p>Free Trial doesn’t need checkout. For Plus or Ultra, select a plan from the memberships page.</p><a className="button button-dark" href="/#memberships">View plans <span>→</span></a></section></main>;
  return <main className="checkout-page"><header className="checkout-header"><Brand /><a href="/customer">Return to your portal</a></header><section className="checkout-card"><a className="checkout-back" href="/#memberships">← Change plan</a><span className="checkout-plan-name">{plan.name} · KSh {plan.priceKes.toLocaleString("en-KE")} / month</span><h1>One quick step to get started.</h1><MpesaCheckoutForm planId={plan.id} /></section><p className="checkout-secure-note">M-Pesa sandbox checkout · your payment credentials stay on the Wellnest server.</p></main>;
}

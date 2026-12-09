"use client";

import { FormEvent, useEffect, useState } from "react";
import type { PlanId } from "@/lib/plans";

type PaymentState = "idle" | "sending" | "pending" | "paid" | "failed";

export function MpesaCheckoutForm({ planId }: { planId: PlanId }) {
  const [phone, setPhone] = useState("");
  const [checkoutRequestId, setCheckoutRequestId] = useState("");
  const [paymentState, setPaymentState] = useState<PaymentState>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!checkoutRequestId || paymentState !== "pending") return;
    let cancelled = false;
    const check = async () => {
      for (let attempt = 0; attempt < 45 && !cancelled; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 4000));
        if (cancelled) return;
        try {
          const response = await fetch(`/api/payments/mpesa/status?checkoutRequestId=${encodeURIComponent(checkoutRequestId)}`, { cache: "no-store" });
          const data = await response.json();
          if (!response.ok) continue;
          if (data.status === "paid") { setPaymentState("paid"); setMessage("Payment confirmed. Your plan is active."); return; }
          if (data.status === "failed") { setPaymentState("failed"); setMessage("The payment was not completed. You can try again."); return; }
        } catch { /* Keep waiting for the sandbox callback. */ }
      }
      if (!cancelled) setMessage("We’re still waiting for M-Pesa confirmation. Keep this page open or check again shortly.");
    };
    void check();
    return () => { cancelled = true; };
  }, [checkoutRequestId, paymentState]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentState("sending"); setMessage(""); setCheckoutRequestId("");
    try {
      const response = await fetch("/api/payments/mpesa/stk-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey: planId, phone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Could not start checkout.");
      setCheckoutRequestId(data.checkoutRequestId);
      setPaymentState("pending");
      setMessage(data.message || "Check your phone for the M-Pesa prompt.");
    } catch (error) {
      setPaymentState("failed");
      setMessage(error instanceof Error ? error.message : "Could not start checkout. Please try again.");
    }
  }

  return <div className="mpesa-checkout">
    {paymentState === "paid" ? <div className="checkout-success"><span>✓</span><h2>Payment confirmed</h2><p>Your plan is active and ready to use.</p><a className="button button-dark" href="/customer">Go to your portal <span>→</span></a></div> : <>
      <div className="checkout-instructions"><span className="checkout-step">SECURE SANDBOX CHECKOUT</span><h2>Pay with M-Pesa</h2><p>Enter the Kenyan mobile number that should receive the payment request. We’ll send an STK prompt for <strong>KSh {planId === "plus" ? "299" : "600"}</strong>.</p></div>
      <form className="checkout-form" onSubmit={submit}>
        <label htmlFor="mpesa-phone">M-Pesa phone number</label>
        <div className="phone-input"><span>🇰🇪 +254</span><input id="mpesa-phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="712 345 678" value={phone} onChange={event => setPhone(event.target.value)} maxLength={18} required disabled={paymentState === "sending" || paymentState === "pending"} /></div>
        <small>Use a number enabled in your Daraja sandbox simulator.</small>
        {message && <p className={`checkout-message checkout-${paymentState}`} role={paymentState === "failed" ? "alert" : "status"}>{message}</p>}
        {checkoutRequestId && paymentState === "pending" && <p className="checkout-reference">Payment reference: {checkoutRequestId}</p>}
        <button className="button button-dark checkout-submit" type="submit" disabled={paymentState === "sending" || paymentState === "pending"}>{paymentState === "sending" ? "Sending request…" : paymentState === "pending" ? "Waiting for M-Pesa…" : paymentState === "failed" ? "Try M-Pesa again" : "Send payment request"}<span>→</span></button>
      </form>
      <p className="checkout-renewal">Plus and Ultra are monthly plans. Payments are initiated manually; automatic recurring payments are not enabled.</p>
    </>}
  </div>;
}

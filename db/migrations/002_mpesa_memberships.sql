-- Move from focus memberships to priced service tiers and record M-Pesa STK Push attempts.
ALTER TABLE public.membership_subscriptions
  DROP CONSTRAINT IF EXISTS membership_subscriptions_plan_key_check;

UPDATE public.membership_subscriptions
SET plan_key = CASE plan_key
  WHEN 'move' THEN 'free-trial'
  WHEN 'nourish' THEN 'plus'
  WHEN 'whole-self' THEN 'ultra'
  ELSE plan_key
END;

ALTER TABLE public.membership_subscriptions
  ADD CONSTRAINT membership_subscriptions_plan_key_check
  CHECK (plan_key IN ('free-trial', 'plus', 'ultra'));

CREATE TABLE IF NOT EXISTS public.mpesa_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  subscription_id uuid NOT NULL REFERENCES public.membership_subscriptions(id) ON DELETE CASCADE,
  plan_key text NOT NULL CHECK (plan_key IN ('plus', 'ultra')),
  amount_kes integer NOT NULL CHECK (amount_kes > 0),
  phone_number text NOT NULL,
  merchant_request_id text,
  checkout_request_id text UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  mpesa_receipt_number text,
  result_code integer,
  result_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS mpesa_payments_customer_created_idx
  ON public.mpesa_payments (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS mpesa_payments_subscription_status_idx
  ON public.mpesa_payments (subscription_id, status, created_at DESC);

-- Lifestyle initial application tables for Neon Postgres.
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id text NOT NULL UNIQUE,
  full_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.membership_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  plan_key text NOT NULL CHECK (plan_key IN ('move', 'nourish', 'whole-self')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'paused', 'cancelled')),
  started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS membership_one_current_plan_per_customer
  ON public.membership_subscriptions (customer_id) WHERE status IN ('pending', 'active');

CREATE TABLE IF NOT EXISTS public.worker_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id text,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  specialty text NOT NULL CHECK (specialty IN ('fitness_coach', 'nutritionist', 'psychologist', 'other')),
  biography text,
  qualifications text[] NOT NULL DEFAULT '{}',
  years_experience integer CHECK (years_experience IS NULL OR years_experience BETWEEN 0 AND 80),
  website_url text,
  consented_at timestamptz NOT NULL,
  review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected')),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX IF NOT EXISTS worker_applications_status_submitted_idx ON public.worker_applications (review_status, submitted_at DESC);
CREATE INDEX IF NOT EXISTS worker_applications_email_idx ON public.worker_applications (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS worker_applications_auth_user_idx ON public.worker_applications (auth_user_id) WHERE auth_user_id IS NOT NULL;

-- Team access is granted manually by an administrator after application review.
CREATE TABLE IF NOT EXISTS public.team_members (
  auth_user_id text PRIMARY KEY,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);

ALTER TABLE public.worker_applications ADD COLUMN IF NOT EXISTS auth_user_id text;
CREATE UNIQUE INDEX IF NOT EXISTS worker_applications_auth_user_idx ON public.worker_applications (auth_user_id) WHERE auth_user_id IS NOT NULL;

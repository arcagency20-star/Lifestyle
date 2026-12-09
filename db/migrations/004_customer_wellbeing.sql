CREATE TABLE IF NOT EXISTS public.worker_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_user_id text NOT NULL REFERENCES public.team_members(auth_user_id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  session_type text NOT NULL DEFAULT 'online' CHECK (session_type IN ('online','in_person')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','booked','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at),
  UNIQUE(worker_user_id, starts_at)
);
CREATE INDEX IF NOT EXISTS worker_availability_open_idx ON public.worker_availability(starts_at) WHERE status='open';

CREATE TABLE IF NOT EXISTS public.customer_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  availability_id uuid NOT NULL UNIQUE REFERENCES public.worker_availability(id),
  worker_user_id text NOT NULL REFERENCES public.team_members(auth_user_id),
  session_type text NOT NULL DEFAULT 'online' CHECK (session_type IN ('online','in_person')),
  status text NOT NULL DEFAULT 'booked' CHECK (status IN ('booked','completed','cancelled')),
  meeting_url text,
  customer_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customer_appointments_customer_idx ON public.customer_appointments(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS customer_appointments_worker_idx ON public.customer_appointments(worker_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.customer_habit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  habit_key text NOT NULL CHECK (habit_key IN ('movement','mindfulness','nutrition','sleep','water')),
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  completed boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(customer_id, habit_key, log_date)
);
CREATE INDEX IF NOT EXISTS customer_habit_logs_history_idx ON public.customer_habit_logs(customer_id, log_date DESC);

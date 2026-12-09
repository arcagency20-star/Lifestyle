ALTER TABLE public.customer_appointments DROP CONSTRAINT IF EXISTS customer_appointments_status_check;
ALTER TABLE public.customer_appointments ADD CONSTRAINT customer_appointments_status_check CHECK (status IN ('booked','confirmed','completed','cancelled'));
CREATE INDEX IF NOT EXISTS customer_appointments_status_date_idx ON public.customer_appointments(status, updated_at DESC);
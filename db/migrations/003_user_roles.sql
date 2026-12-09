-- Lifestyle role-based access control foundation.
-- Apply this migration to the isolated production-readiness Neon branch first.
CREATE TABLE IF NOT EXISTS public.user_roles (
  auth_user_id text PRIMARY KEY,
  role text NOT NULL CHECK (role IN ('admin', 'worker', 'customer')),
  assigned_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_roles_role_idx ON public.user_roles (role);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.user_roles IS 'Server-managed application roles. Never allow public self-assignment of admin or worker roles.';

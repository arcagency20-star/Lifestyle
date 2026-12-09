import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export type AppRole = "admin" | "worker" | "customer";

export type AuthorizedUser = {
  userId: string;
  email: string;
  role: AppRole;
};

export async function getCurrentAuthorizedUser(): Promise<AuthorizedUser | null> {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return null;

  const sql = getDatabase();
  const [record] = await sql`SELECT role FROM public.user_roles WHERE auth_user_id = ${session.user.id} LIMIT 1`;
  if (!record || !["admin", "worker", "customer"].includes(String(record.role))) return null;

  return {
    userId: session.user.id,
    email: session.user.email,
    role: record.role as AppRole,
  };
}

export async function requireAppRole(allowedRoles: AppRole[]): Promise<AuthorizedUser> {
  const user = await getCurrentAuthorizedUser();
  if (!user) {
    const { data: session } = await getAuth().getSession();
    if (!session?.user) redirect("/login");
    redirect("/access-denied");
  }
  if (!allowedRoles.includes(user.role)) redirect("/access-denied");
  return user;
}

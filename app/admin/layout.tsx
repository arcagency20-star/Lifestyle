import type { ReactNode } from "react";
import { requireAppRole } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAppRole(["admin"]);
  return children;
}

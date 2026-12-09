import type { ReactNode } from "react";
import { requireAppRole } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export default async function CustomerLayout({ children }: { children: ReactNode }) {
  await requireAppRole(["customer"]);
  return children;
}

import type { ReactNode } from "react";
import { requireAppRole } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export default async function TeamLayout({ children }: { children: ReactNode }) {
  await requireAppRole(["worker"]);
  return children;
}

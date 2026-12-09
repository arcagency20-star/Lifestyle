import { redirect } from "next/navigation";

export default async function AdminSection({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.at(-1) ?? "overview";
  if (key === "customers") redirect("/admin/customers");
  if (key === "team") redirect("/admin/team");
  redirect("/admin");
}

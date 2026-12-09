import { SectionPlaceholder } from "@/components/SectionPlaceholder";

const nav = [{label:"Overview",href:"/",icon:"⌂"},{label:"Customers",href:"/customers",icon:"♙"},{label:"Enquiries",href:"/enquiries",icon:"✉"},{label:"Team",href:"/team",icon:"♧"},{label:"Services",href:"/services",icon:"◈"},{label:"Reports",href:"/reports",icon:"▥"}];
const titles: Record<string, string> = { customers: "Customers", enquiries: "Enquiries", team: "Team", services: "Services", reports: "Reports" };

export default async function AdminSection({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.at(-1) ?? "workspace";
  const title = titles[key] ?? key.replaceAll("-", " ").replace(/\b\w/g, (char) => char.toUpperCase());
  return <SectionPlaceholder section={key} title={title} eyebrow="ADMINISTRATION" active={title} nav={nav} user="AD" />;
}

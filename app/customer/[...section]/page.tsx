import { SectionPlaceholder } from "@/components/SectionPlaceholder";

const nav = [{label:"Overview",href:"/",icon:"⌂"},{label:"My plan",href:"/plan",icon:"◷"},{label:"Appointments",href:"/appointments",icon:"▦"},{label:"Messages",href:"/messages",icon:"✉"},{label:"Community",href:"/customer/community",icon:"◎"},{label:"Resources",href:"/resources",icon:"▤"}];
const titles: Record<string, string> = { plan: "My plan", appointments: "Appointments", messages: "Messages", resources: "Resources" };

export default async function CustomerSection({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.at(-1) ?? "workspace";
  const title = titles[key] ?? key.replaceAll("-", " ").replace(/\b\w/g, (char) => char.toUpperCase());
  return <SectionPlaceholder section={key} title={title} eyebrow="YOUR SPACE" active={key === "plan" ? "My plan" : title} nav={nav} user="AM" />;
}

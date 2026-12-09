import { SectionPlaceholder } from "@/components/SectionPlaceholder";

const nav = [{label:"My day",href:"/",icon:"⌂"},{label:"Customers",href:"/customers",icon:"♙"},{label:"Calendar",href:"/calendar",icon:"▦"},{label:"Tasks",href:"/tasks",icon:"☷"},{label:"Messages",href:"/messages",icon:"✉"},{label:"Community",href:"/team/community",icon:"◎"}];
const titles: Record<string, string> = { customers: "Customers", calendar: "Calendar", tasks: "Tasks", messages: "Messages" };

export default async function TeamSection({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const key = section.at(-1) ?? "workspace";
  const title = titles[key] ?? key.replaceAll("-", " ").replace(/\b\w/g, (char) => char.toUpperCase());
  return <SectionPlaceholder section={key} title={title} eyebrow="TEAM WORKSPACE" active={title} nav={nav} user="JT" />;
}

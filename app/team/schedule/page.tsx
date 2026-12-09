import { PortalShell } from "@/components/PortalShell";
import { WorkerSchedule } from "@/components/WorkerSchedule";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
import { redirect } from "next/navigation";

const nav=[
 {label:"My day",href:"/team",icon:"⌂"},
 {label:"Customers",href:"/team/customers",icon:"♙"},
 {label:"Calendar",href:"/team/schedule",icon:"▦"},
 {label:"Tasks",href:"/team/tasks",icon:"☷"},
 {label:"Messages",href:"/team/messages",icon:"✉"},
 {label:"Community",href:"/team/community",icon:"◎"}
];
export const dynamic="force-dynamic";
export default async function TeamSchedulePage(){
 const {data:session}=await getAuth().getSession();
 if(!session?.user)redirect("/team/login");
 const sql=getDatabase();
 const [member]=await sql`SELECT is_active FROM public.team_members WHERE auth_user_id=${session.user.id}`;
 if(!member?.is_active)redirect("/team");
 return <PortalShell eyebrow="TEAM WORKSPACE" title="Calendar" active="Calendar" nav={nav} user={String(session.user.name||"TM").split(/\s+/).map((x:string)=>x[0]).join("").slice(0,2).toUpperCase()} workerPortal><WorkerSchedule/></PortalShell>;
}

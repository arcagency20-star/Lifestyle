import { NextRequest,NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
export const runtime="nodejs";
export async function POST(request:NextRequest,{params}:{params:Promise<{postId:string}>}) {
 try {
  const {data:session}=await getAuth().getSession();
  if(!session?.user)return NextResponse.json({error:"Sign in to comment."},{status:401});
  const {postId}=await params; const payload=await request.json();
  const body=typeof payload.body==="string"?payload.body.trim():"";
  if(!body||body.length>1000)return NextResponse.json({error:"Comments must be 1–1,000 characters."},{status:400});
  const sql=getDatabase(); const [worker]=await sql`SELECT is_active FROM public.team_members WHERE auth_user_id=${session.user.id}`;
  if(worker&&!worker.is_active)return NextResponse.json({error:"Worker access is not active."},{status:403});
  const role=worker?.is_active?"worker":"customer"; const name=(session.user.name||session.user.email||"Community member").toString().slice(0,100);
  const [comment]=await sql`INSERT INTO public.community_comments(post_id,author_user_id,author_role,author_name,body) SELECT p.id,${session.user.id},${role},${name},${body} FROM public.community_posts p WHERE p.id=${postId} RETURNING id,author_name,author_role,body,created_at`;
  if(!comment)return NextResponse.json({error:"Post not found."},{status:404});
  return NextResponse.json({comment},{status:201});
 }catch{return NextResponse.json({error:"Could not add comment."},{status:503});}
}
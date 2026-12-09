import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
export const runtime="nodejs";
export async function POST(_request:Request,{params}:{params:Promise<{postId:string}>}) {
 try {
  const {data:session}=await getAuth().getSession();
  if(!session?.user)return NextResponse.json({error:"Sign in to like posts."},{status:401});
  const {postId}=await params; const sql=getDatabase();
  const [worker]=await sql`SELECT is_active FROM public.team_members WHERE auth_user_id=${session.user.id}`;
  if(worker&&!worker.is_active)return NextResponse.json({error:"Worker access is not active."},{status:403});
  const [existing]=await sql`SELECT post_id FROM public.community_likes WHERE post_id=${postId} AND user_id=${session.user.id}`;
  if(existing)await sql`DELETE FROM public.community_likes WHERE post_id=${postId} AND user_id=${session.user.id}`;
  else await sql`INSERT INTO public.community_likes(post_id,user_id) VALUES(${postId},${session.user.id}) ON CONFLICT DO NOTHING`;
  const [count]=await sql`SELECT count(*)::int AS likes_count FROM public.community_likes WHERE post_id=${postId}`;
  return NextResponse.json({liked:!existing,likesCount:count.likes_count});
 } catch{return NextResponse.json({error:"Could not update like."},{status:503});}
}
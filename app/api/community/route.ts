import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function currentMember() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return null;
  const sql = getDatabase();
  const [worker] = await sql`SELECT is_active FROM public.team_members WHERE auth_user_id = ${session.user.id}`;
  if (worker && !worker.is_active) return { denied: true as const };
  return { id: session.user.id, role: worker?.is_active ? "worker" as const : "customer" as const, name: (session.user.name || session.user.email || "Community member").toString().slice(0,100) };
}
export async function GET() {
  try {
    const member = await currentMember();
    if (!member) return NextResponse.json({error:"Sign in to view Community."},{status:401});
    if ("denied" in member) return NextResponse.json({error:"Your worker access is not active."},{status:403});
    const sql = getDatabase();
    const posts = await sql`SELECT p.id,p.author_user_id,p.author_role,p.author_name,p.body,p.media_url,p.media_type,p.created_at,
      (SELECT count(*)::int FROM public.community_likes l WHERE l.post_id=p.id) AS likes_count,
      EXISTS(SELECT 1 FROM public.community_likes l WHERE l.post_id=p.id AND l.user_id=${member.id}) AS liked_by_me,
      COALESCE((SELECT json_agg(json_build_object('id',c.id,'author_name',c.author_name,'author_role',c.author_role,'body',c.body,'created_at',c.created_at) ORDER BY c.created_at ASC) FROM public.community_comments c WHERE c.post_id=p.id),'[]'::json) AS comments
      FROM public.community_posts p ORDER BY p.created_at DESC LIMIT 50`;
    return NextResponse.json({posts});
  } catch(error) { console.error("Community feed failed",error); return NextResponse.json({error:"Community is temporarily unavailable."},{status:503}); }
}
export async function POST(request: NextRequest) {
  try {
    const member = await currentMember();
    if (!member) return NextResponse.json({error:"Sign in to create a post."},{status:401});
    if ("denied" in member) return NextResponse.json({error:"Your worker access is not active."},{status:403});
    const payload = await request.json();
    const body = typeof payload.body==="string" ? payload.body.trim() : "";
    const mediaUrl = typeof payload.mediaUrl==="string" ? payload.mediaUrl.trim() : "";
    const mediaType = payload.mediaType==="video" ? "video" : payload.mediaType==="image" ? "image" : null;
    if(body.length>2200) return NextResponse.json({error:"Keep captions under 2,200 characters."},{status:400});
    if(!body&&!mediaUrl) return NextResponse.json({error:"Add a caption or media link."},{status:400});
    if(mediaUrl) {
      let parsed:URL; try { parsed=new URL(mediaUrl); } catch { return NextResponse.json({error:"Enter a valid media URL."},{status:400}); }
      if(parsed.protocol!=="https:"||!mediaType) return NextResponse.json({error:"Media must use a secure HTTPS link and have an image or video type selected."},{status:400});
      if(mediaUrl.length>2000) return NextResponse.json({error:"Media URL is too long."},{status:400});
    }
    const sql=getDatabase();
    const [post]=await sql`INSERT INTO public.community_posts(author_user_id,author_role,author_name,body,media_url,media_type) VALUES(${member.id},${member.role},${member.name},${body},${mediaUrl||null},${mediaType}) RETURNING id`;
    return NextResponse.json({id:post.id},{status:201});
  } catch(error) { console.error("Community post creation failed",error); return NextResponse.json({error:"Could not publish your post."},{status:503}); }
}
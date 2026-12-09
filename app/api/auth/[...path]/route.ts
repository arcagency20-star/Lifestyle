
import { getAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
type Context = { params: Promise<{ path: string[] }> };
const handle = (method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH") => async (request: Request, context: Context) => {
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) {
    return NextResponse.json(
      { error: "Account sign-in is temporarily unavailable. Please contact the Wellnest team." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    return await getAuth().handler()[method](request, context);
  } catch (error) {
    console.error("Neon Auth request failed", { method, error });
    return NextResponse.json(
      { error: "Account sign-in is temporarily unavailable. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
};

export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const DELETE = handle("DELETE");
export const PATCH = handle("PATCH");


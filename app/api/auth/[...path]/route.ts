import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
type Context = { params: Promise<{ path: string[] }> };
const handle = (method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH") => (request: Request, context: Context) => getAuth().handler()[method](request, context);

export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const DELETE = handle("DELETE");
export const PATCH = handle("PATCH");

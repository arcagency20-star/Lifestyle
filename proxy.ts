import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

async function securePortal(request: NextRequest, loginUrl: string, publicRoutes: string[] = []) {
  try {
    return await getAuth().middleware({ loginUrl, publicRoutes })(request);
  } catch {
    return new NextResponse("Portal authentication is not configured. Set the Neon Auth environment variables.", { status: 503 });
  }
}

export async function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname.toLowerCase();
  const pathname = request.nextUrl.pathname;
  const subdomain = host.split(".")[0];

  // Authentication happens here; the matching app layout checks the user's
  // database-backed role. This keeps authorization on the server as well.
  if (subdomain === "admin" || pathname === "/admin" || pathname.startsWith("/admin/")) {
    const denied = await securePortal(request, "/login");
    if (denied.status !== 200) return denied;
    if (subdomain === "admin" && !pathname.startsWith("/admin")) {
      return NextResponse.rewrite(new URL(`/admin${pathname === "/" ? "" : pathname}`, request.url));
    }
    return NextResponse.next();
  }

  if (subdomain === "app" && !pathname.startsWith("/customer")) {
    const denied = await securePortal(request, "/login", ["/login", "/register"]);
    if (denied.status !== 200) return denied;
    return NextResponse.rewrite(new URL(`/customer${pathname === "/" ? "" : pathname}`, request.url));
  }

  if ((subdomain === "team" || subdomain === "workers") && !pathname.startsWith("/team")) {
    const denied = await securePortal(request, "/team/login", ["/team/login", "/team/register", "/worker-apply"]);
    if (denied.status !== 200) return denied;
    return NextResponse.rewrite(new URL(`/team${pathname === "/" ? "" : pathname}`, request.url));
  }

  if (pathname === "/customer" || pathname.startsWith("/customer/")) {
    return securePortal(request, "/login", ["/login", "/register"]);
  }

  if ((pathname === "/team" || pathname.startsWith("/team/")) &&
      pathname !== "/team/login" && pathname !== "/team/register" && pathname !== "/worker-apply") {
    return securePortal(request, "/team/login", ["/team/login", "/team/register", "/worker-apply"]);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

function unauthorized() {
  return new NextResponse("Staff administration access required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Lifestyle Admin", charset="UTF-8"' },
  });
}

function secureAdmin(request: NextRequest) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    return new NextResponse("Admin access is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD.", { status: 503 });
  }

  const header = request.headers.get("authorization");
  if (!header?.startsWith("Basic ")) return unauthorized();

  try {
    const decoded = atob(header.slice(6));
    const separator = decoded.indexOf(":");
    if (separator < 0) return unauthorized();
    const suppliedUser = decoded.slice(0, separator);
    const suppliedPassword = decoded.slice(separator + 1);
    if (suppliedUser !== username || suppliedPassword !== password) return unauthorized();
  } catch {
    return unauthorized();
  }
  return null;
}

async function securePortal(request: NextRequest, loginUrl: string, publicRoutes: string[]) {
  try {
    return await getAuth().middleware({ loginUrl, publicRoutes })(request);
  } catch {
    return new NextResponse("Portal authentication is not configured. Set the Neon Auth environment variables.", { status: 503 });
  }
}

export async function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname.toLowerCase();
  const pathname = request.nextUrl.pathname;
  const isLocal = host === "localhost" || host.endsWith(".localhost");
  const subdomain = host.split(".")[0];

  // Admin routes require a configured credential in every environment. Replace
  // this prototype gate with SSO/OIDC and role-based authorization before production.
  if (subdomain === "admin" || pathname.startsWith("/admin")) {
    if (!(subdomain === "admin" || (isLocal && host === "localhost"))) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    const denied = secureAdmin(request);
    if (denied) return denied;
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
  if (subdomain === "app" || pathname === "/customer" || pathname.startsWith("/customer/")) {
    const denied = await securePortal(request, "/login", ["/login", "/register"]);
    if (denied.status !== 200) return denied;
    if (subdomain === "app" && !pathname.startsWith("/customer")) return NextResponse.rewrite(new URL(`/customer${pathname === "/" ? "" : pathname}`, request.url));
  }
  if ((pathname === "/team" || pathname.startsWith("/team/")) && pathname !== "/team/login" && pathname !== "/team/register" && pathname !== "/worker-apply") {
    return securePortal(request, "/team/login", ["/team/login", "/team/register", "/worker-apply"]);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

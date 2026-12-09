import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Public admin routes that must NOT require prior authentication
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/set-password"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_ADMIN_PATHS.includes(pathname.replace(/\/$/, ""))) {
    return NextResponse.next();
  }

  const session = await auth();
  if (!session?.user) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if ((session.user as { status?: string }).status === "inactive") {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("error", "AccountInactive");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };

import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PROTECTED_PATHS = ["/pakej-korban", "/tempahan-saya", "/profil"];

function matchesPath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Redirect only — every admin page/action re-checks the role against the DB (lib/require-admin.ts).
  if (matchesPath(pathname, "/admin")) {
    if (!req.auth) {
      const loginUrl = new URL("/log-masuk", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (req.auth.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return;
  }

  const isProtected = PROTECTED_PATHS.some((path) => matchesPath(pathname, path));
  if (isProtected && !req.auth) {
    const loginUrl = new URL("/log-masuk", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/pakej-korban/:path*", "/tempahan-saya/:path*", "/profil/:path*", "/admin/:path*"],
};

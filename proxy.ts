import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PROTECTED_PATHS = ["/pakej-korban", "/tempahan-saya", "/profil"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isProtected && !req.auth) {
    const loginUrl = new URL("/log-masuk", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/pakej-korban/:path*", "/tempahan-saya/:path*", "/profil/:path*"],
};

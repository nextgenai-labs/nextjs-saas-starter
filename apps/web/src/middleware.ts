import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/middleware";
import { logger } from "@/lib/logger";
import { getSecurityHeaders } from "@/lib/security/headers";

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|error|login|register|forgot-password|reset-password|verify-email|$).*)",
  ],
};

export default auth((req) => {
  const start = performance.now();
  const { pathname } = req.nextUrl;

  if (!req.auth && !pathname.startsWith("/auth")) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl, { headers: getSecurityHeaders() });
  }

  const duration = performance.now() - start;
  logger.info("Request processed", {
    path: pathname,
    method: req.method,
    durationMs: Math.round(duration),
    authenticated: !!req.auth,
  });
});

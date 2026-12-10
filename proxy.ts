import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const CANONICAL_HOST = "touchparadise.com.np";

function isLocalOrDevHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    hostname.endsWith(".local")
  );
}

export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host") || request.nextUrl.host;
  const hostname = hostHeader.split(":")[0].toLowerCase();

  // Never redirect local development traffic
  if (isLocalOrDevHost(hostname)) {
    return NextResponse.next();
  }

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .toLowerCase();
  const isHttp =
    forwardedProto === "http" ||
    (!forwardedProto && request.nextUrl.protocol === "http:");
  const isWww = hostname === `www.${CANONICAL_HOST}`;

  if (isHttp || isWww) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    if (isWww) {
      url.host = CANONICAL_HOST;
    }
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run on all request paths except Next.js internals and static files.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)",
  ],
};

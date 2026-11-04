import { NextRequest, NextResponse } from "next/server";
import { unsealData } from "iron-session";
import { SESSION_COOKIE_NAME, getSessionSecret } from "@/lib/session-config";
import type { SessionData } from "@/lib/session";

const PROTECTED_PREFIXES = [
  "/compte",
  "/admin",
  "/commande",
  "/formation/confirmation",
  "/box/confirmation",
];

function cspHeader(nonce: string) {
  const isDev = process.env.NODE_ENV === "development";
  return `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""};
    style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`};
    img-src 'self' blob: data:;
    font-src 'self';
    connect-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function readSessionOptimistically(
  request: NextRequest,
): Promise<SessionData | null> {
  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) return null;

  try {
    return await unsealData<SessionData>(cookie, {
      password: getSessionSecret(),
    });
  } catch {
    // Invalid/expired seal: treat as logged out rather than failing the
    // request. The real authorization check always happens again server
    // side (lib/auth.ts), this is only a redirect shortcut.
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const contentSecurityPolicy = cspHeader(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);

  const { pathname } = request.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const needsAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (needsAuth) {
    const session = await readSessionOptimistically(request);
    if (!session?.userId) {
      return NextResponse.redirect(new URL("/connexion", request.url));
    }
    if (needsAdmin && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

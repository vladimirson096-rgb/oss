import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { DEFAULT_LANG, LANG_COOKIE, isLang, pickFromAcceptLanguage } from "@/i18n/config";

async function adminGate(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  // Optimistic check only. Every admin action and loader calls requireAdmin() itself.
  const token = request.cookies.get("dp_admin")?.value;
  let ok = false;
  if (token && process.env.AUTH_SECRET) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET));
      ok = payload.role === "admin";
    } catch {
      ok = false;
    }
  }
  if (!ok) return NextResponse.redirect(new URL("/admin/login", request.url));
  return NextResponse.next();
}

/**
 * Russian lives at "/" (rewritten to /ru), Uzbek at /uz.
 * On "/" an explicit choice (cookie) wins, then the browser's Accept-Language.
 */
function localeRouting(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === `/${DEFAULT_LANG}` || pathname.startsWith(`/${DEFAULT_LANG}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LANG.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  const cookie = request.cookies.get(LANG_COOKIE)?.value;
  const wanted = isLang(cookie) ? cookie : pickFromAcceptLanguage(request.headers.get("accept-language"));
  if (wanted && wanted !== DEFAULT_LANG) {
    const res = NextResponse.redirect(new URL(`/${wanted}${search}`, request.url), 307);
    res.headers.set("Vary", "Accept-Language, Cookie");
    return res;
  }
  const res = NextResponse.rewrite(new URL(`/${DEFAULT_LANG}${search}`, request.url));
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return adminGate(request);
  return localeRouting(request);
}

export const config = {
  matcher: ["/", "/ru", "/ru/:path*", "/admin/:path*"],
};

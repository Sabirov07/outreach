import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  isAuthEnabled,
  isValidAuthToken,
  sanitizeRedirectPath,
} from "@/lib/auth";

export async function proxy(request: NextRequest) {
  if (!isAuthEnabled()) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = await isValidAuthToken(token);

  if (pathname.startsWith("/login")) {
    if (!isAuthenticated) {
      return NextResponse.next();
    }

    const redirectUrl = new URL(
      sanitizeRedirectPath(request.nextUrl.searchParams.get("next")),
      request.url
    );
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthenticated) {
    return NextResponse.next();
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", `${pathname}${search}`);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

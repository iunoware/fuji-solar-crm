// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export function middleware(request: NextRequest) {
//   return NextResponse.next();
// }

// export const config = {
//   matcher: "/:path*", // runs on all routes
// };

import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "fuji_crm_session";

const publicRoutes = ["/login", "/forgot-password"];

function getAuthSecret() {
  if (!process.env.AUTH_SECRET) {
    throw new Error("AUTH_SECRET is not set");
  }

  return new TextEncoder().encode(process.env.AUTH_SECRET);
}

async function isValidSession(token: string | undefined) {
  if (!token) return false;

  try {
    await jwtVerify(token, getAuthSecret());
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isLoggedIn = await isValidSession(token);

  const isPublicRoute = publicRoutes.includes(pathname);

  // const isLoginPage = pathname === "/login";

  if (isPublicRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!isPublicRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);

    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(SESSION_COOKIE_NAME);

    return response;
  }

  return NextResponse.next();
}

/*
 * Run middleware only on pages, not:
 * - api routes
 * - _next static files
 * - image optimizer
 * - favicon
 * - public files with extensions
 */
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

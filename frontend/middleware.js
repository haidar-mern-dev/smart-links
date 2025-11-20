import { NextResponse } from "next/server";
import jwt_decode from "jwt-decode";

// Backend API URL used by middleware when calling refresh-token
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/static") ||
    pathname === "/favicon.ico" ||
    pathname === "/login" ||
    pathname === "/signup"
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (accessToken) {
    let payload = null;
    try {
      payload = jwt_decode(accessToken);
    } catch (e) {
      payload = null;
    }
    if (payload && payload.exp) {
      const now = Date.now() / 1000;
      if (payload.exp > now) {
        // If this is an admin route, ensure role is admin
        if (pathname.startsWith("/admin")) {
          if (payload.role === "admin") return NextResponse.next();
          const loginUrl = new URL("/login", request.url);
          loginUrl.searchParams.set("from", request.nextUrl.pathname);
          return NextResponse.redirect(loginUrl);
        }
        return NextResponse.next();
      }
    }
  }

  if (!refreshToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  let refreshPayload = null;
  try {
    refreshPayload = jwt_decode(refreshToken);
  } catch (e) {
    refreshPayload = null;
  }
  if (!refreshPayload || !refreshPayload.exp) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  const now = Date.now() / 1000;
  if (refreshPayload.exp <= now) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const refreshRes = await fetch(`${API_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { cookie: request.headers.get("cookie") || "" },
    });

    if (!refreshRes.ok) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }

    const data = await refreshRes.json();
    const newAccess = data.token || data.accessToken;
    const newRefresh = data.refreshToken;

    const response = NextResponse.next();
    // If this is an admin route, ensure new access token has admin role
    if (pathname.startsWith("/admin")) {
      let newPayload = null;
      try {
        newPayload = jwt_decode(newAccess);
      } catch (e) {
        newPayload = null;
      }
      if (!newPayload || newPayload.role !== "admin") {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("from", request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
    if (newAccess) {
      response.cookies.set("accessToken", newAccess, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60,
      });
    }
    if (newRefresh) {
      response.cookies.set("refreshToken", newRefresh, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    return response;
  } catch (err) {
    console.error("Middleware refresh error:", err);
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
}

// Only run middleware on application routes (exclude api/_next and public pages)
export const config = {
  matcher: ["/((?!_next|api|static|favicon.ico|login|signup).*)"],
};

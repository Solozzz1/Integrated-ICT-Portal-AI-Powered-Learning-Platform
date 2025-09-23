import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const protectedRoutes = ["/", "/admin", "/resources", "/forum", "/ai-assistant", "/news", "/profile"]
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || (route !== "/" && pathname.startsWith(route)),
  )

  // Allow login page and public assets
  if (pathname === "/login" || pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return NextResponse.next()
  }

  // Check for authentication token
  const authToken = request.cookies.get("auth-token")

  if (isProtectedRoute && !authToken) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Admin-only routes
  if (pathname.startsWith("/admin")) {
    const userRole = request.cookies.get("user-role")?.value
    if (userRole !== "admin") {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
}

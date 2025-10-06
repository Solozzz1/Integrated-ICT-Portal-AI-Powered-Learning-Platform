import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const protectedRoutes = ["/", "/admin", "/resources", "/forum", "/ai-assistant", "/news", "/profile"]
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || (route !== "/" && pathname.startsWith(route)),
  )

  // Allow login page and public assets
  if (
    pathname === "/login" ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/public")
  ) {
    return NextResponse.next()
  }

  // Prefer NextAuth JWT session
  let roleFromSession: string | null = null
  let userIdFromSession: string | null = null
  try {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
    if (token) {
      roleFromSession = (token.role as string) || null
      userIdFromSession = (token.sub as string) || null
    }
  } catch {
    // ignore
  }

  // Legacy cookie fallback
  const authToken = request.cookies.get("auth-token")
  const legacyRole = request.cookies.get("user-role")?.value

  const isAuthenticated = Boolean(roleFromSession || authToken)

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Admin-only routes
  if (pathname.startsWith("/admin")) {
    const normalizedRole = (roleFromSession || legacyRole || "").toString().toUpperCase()
    if (normalizedRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  // Attach user context headers for downstream (optional, non-breaking)
  const response = NextResponse.next()
  if (userIdFromSession) {
    response.headers.set("x-user-id", userIdFromSession)
    if (roleFromSession) response.headers.set("x-user-role", roleFromSession)
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
}

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export interface AuthenticatedUser {
    id: string
    email: string
    role: string
}

export async function getAuthenticatedUser(request: Request, options?: { allowAutoProvision?: boolean }): Promise<AuthenticatedUser | null> {
    // 1) Try NextAuth session
    try {
        const session = await getServerSession(authOptions)
        const u: any = session?.user
        if (u?.id && u?.email) {
            return { id: String(u.id), email: String(u.email), role: String((u as any).role || "STUDENT") }
        }
    } catch { /* ignore */ }

    // 2) Try auth-token cookie (user id)
    try {
        const cookieHeader = request.headers.get("cookie") || ""
        const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
        if (authToken) {
            const user = await prisma.user.findUnique({ where: { id: authToken } })
            if (user) {
                return { id: user.id, email: user.email, role: String(user.role) }
            }
        }

        // 3) Optional role cookie auto-provision for local/testing
        const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
        if (options?.allowAutoProvision !== false && roleCookie) {
            const normalized = roleCookie.toUpperCase()
            const fallbackEmail = normalized === 'EDUCATOR' ? 'educator@ict.gov.zw' : 'student@ict.gov.zw'
            let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
            if (!existing) {
                existing = await prisma.user.create({
                    data: {
                        email: fallbackEmail,
                        name: normalized === 'EDUCATOR' ? 'Educator' : 'Student',
                        passwordHash: 'oauth-user',
                        role: normalized as any,
                        isActive: true,
                    }
                })
            }
            return { id: existing.id, email: existing.email, role: String(existing.role) }
        }
    } catch { /* ignore */ }

    return null
}

/**
 * Require authentication for an API route
 * Returns user or throws error response
 */
export async function requireAuth(request: Request) {
    const user = await getAuthenticatedUser(request)

    if (!user) {
        throw new Error("UNAUTHORIZED")
    }

    return user
}

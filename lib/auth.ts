import { PrismaAdapter } from "@auth/prisma-adapter"
import type { NextAuthOptions } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import GitHub from "next-auth/providers/github"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

// Helper function to validate and clean NextAuth URL
function validateNextAuthUrl(url: string | undefined): string {
    if (!url) return 'http://localhost:3000';

    // Remove any comma-separated values and take the first URL
    const cleanUrl = url.split(',')[0].trim();

    try {
        new URL(cleanUrl);
        return cleanUrl;
    } catch (error) {
        console.warn(`Invalid NEXTAUTH_URL detected: ${url}, using fallback: http://localhost:3000`);
        return 'http://localhost:3000';
    }
}

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma) as any,
    session: { strategy: "jwt" },
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    console.log("[Auth] Missing credentials")
                    return null
                }
                try {
                    console.log("[Auth] Attempting login for:", credentials.email)
                    const user = await prisma.user.findUnique({ where: { email: credentials.email } })

                    if (!user) {
                        console.log("[Auth] User not found:", credentials.email)
                        return null
                    }

                    if (!user.isActive) {
                        console.log("[Auth] User is not active:", credentials.email)
                        return null
                    }

                    const isValid = await bcrypt.compare(credentials.password, user.passwordHash)
                    if (!isValid) {
                        console.log("[Auth] Invalid password for:", credentials.email)
                        return null
                    }

                    console.log("[Auth] Login successful for:", credentials.email, "Role:", user.role)
                    return { id: user.id, email: user.email, name: user.name, role: user.role }
                } catch (err) {
                    console.error("[Auth] Database error during login:", err)
                    return null
                }
            },
        }),
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            allowDangerousEmailAccountLinking: true,
        }),
        GitHub({
            clientId: process.env.GITHUB_CLIENT_ID || "",
            clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = (user as any).role
                // Persist user id in token for convenience in server routes
                token.sub = (user as any).id || token.sub
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                ; (session.user as any).role = token.role
                    ; (session.user as any).id = token.sub
            }
            return session
        },
    },
    events: {
        async signIn({ user }) {
            // Best-effort update of lastLogin; ignore failures
            try {
                if (user?.id) {
                    await prisma.user.update({
                        where: { id: user.id as string },
                        data: { lastLogin: new Date() },
                    })
                }
            } catch {
                // noop
            }
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
}

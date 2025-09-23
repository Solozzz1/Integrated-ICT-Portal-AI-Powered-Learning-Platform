import { PrismaAdapter } from "@auth/prisma-adapter"
import type { NextAuthOptions } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" },
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null
                try {
                    const user = await prisma.user.findUnique({ where: { email: credentials.email } })
                    if (!user || !user.isActive) return null
                    const isValid = await bcrypt.compare(credentials.password, user.passwordHash)
                    if (!isValid) return null
                    return { id: user.id, email: user.email, name: user.name, role: user.role }
                } catch (err) {
                    // If DB is not available yet, fail gracefully (progressive rollout)
                    return null
                }
            },
        }),
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = (user as any).role
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                ; (session.user as any).role = token.role
            }
            return session
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
}

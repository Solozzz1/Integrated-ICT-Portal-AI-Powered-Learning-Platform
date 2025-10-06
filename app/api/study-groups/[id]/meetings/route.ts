import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        let userId = (session?.user as any)?.id || ""

        if (!userEmail || !userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) {
                        userEmail = u.email
                        userId = u.id
                    }
                }
            } catch { /* ignore */ }
        }

        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: userEmail } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const studyGroupId = params.id

        // Check if user is a member of the study group
        const membership = await prisma.studyGroupMember.findUnique({
            where: {
                studyGroupId_userId: {
                    studyGroupId,
                    userId: user.id
                }
            }
        })

        if (!membership) {
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 })
        }

        const meetings = await prisma.studyGroupMeeting.findMany({
            where: { studyGroupId },
            orderBy: { scheduledFor: "asc" }
        })

        return NextResponse.json({ meetings })
    } catch (error) {
        console.error("Error fetching study group meetings:", error)
        return NextResponse.json({ error: "Failed to fetch meetings" }, { status: 500 })
    }
}

export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        let userId = (session?.user as any)?.id || ""

        if (!userEmail || !userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) {
                        userEmail = u.email
                        userId = u.id
                    }
                }
            } catch { /* ignore */ }
        }

        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({ where: { email: userEmail } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const studyGroupId = params.id

        // Check if user is a member and has permission to create meetings
        const membership = await prisma.studyGroupMember.findUnique({
            where: {
                studyGroupId_userId: {
                    studyGroupId,
                    userId: user.id
                }
            }
        })

        if (!membership) {
            return NextResponse.json({ error: "Not a member of this study group" }, { status: 403 })
        }

        if (!["owner", "moderator"].includes(membership.role)) {
            return NextResponse.json({ error: "Insufficient permissions to create meetings" }, { status: 403 })
        }

        const body = await request.json()

        const schema = z.object({
            title: z.string().min(3).max(100),
            description: z.string().optional(),
            scheduledFor: z.string().datetime(),
            duration: z.number().min(15).max(480).default(60), // 15 minutes to 8 hours
            zoomUrl: z.string().url().optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const data = parsed.data

        const meeting = await prisma.studyGroupMeeting.create({
            data: {
                studyGroupId,
                title: data.title,
                description: data.description,
                scheduledFor: new Date(data.scheduledFor),
                duration: data.duration,
                zoomUrl: data.zoomUrl
            }
        })

        return NextResponse.json({ meeting })
    } catch (error) {
        console.error("Error creating study group meeting:", error)
        return NextResponse.json({ error: "Failed to create meeting" }, { status: 500 })
    }
}

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        if (!userEmail) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) userEmail = u.email
                }
                if (!userEmail) {
                    const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
                    if (roleCookie) {
                        const fallbackEmail = roleCookie.toLowerCase() === 'educator' ? 'educator@ict.gov.zw' : 'student@ict.gov.zw'
                        let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                        if (!existing) {
                            existing = await prisma.user.create({
                                data: {
                                    email: fallbackEmail,
                                    name: roleCookie.toLowerCase() === 'educator' ? 'Educator' : 'Student',
                                    passwordHash: 'oauth-user',
                                    role: (roleCookie.toUpperCase() as any),
                                    isActive: true,
                                }
                            })
                        }
                        userEmail = existing.email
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

        const url = new URL(request.url)
        const page = parseInt(url.searchParams.get("page") || "1")
        const limit = parseInt(url.searchParams.get("limit") || "20")
        const skip = (page - 1) * limit
        const search = url.searchParams.get("search") || ""
        const topic = url.searchParams.get("topic") || "all"

        const where: any = {}

        // Search filter
        if (search) {
            where.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { topic: { contains: search, mode: "insensitive" } }
            ]
        }

        // Topic filter
        if (topic !== "all") {
            where.topic = topic
        }

        const [total, studyGroups] = await Promise.all([
            prisma.studyGroup.count({ where }),
            prisma.studyGroup.findMany({
                where,
                include: {
                    members: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true
                                }
                            }
                        }
                    },
                    meetings: {
                        where: {
                            status: "scheduled",
                            scheduledFor: { gte: new Date() }
                        },
                        orderBy: { scheduledFor: "asc" },
                        take: 1
                    },
                    _count: {
                        select: {
                            members: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit
            })
        ])

        // Transform the data to include user's join status
        const transformedGroups = studyGroups.map(group => ({
            id: group.id,
            name: group.name,
            description: group.description,
            topic: group.topic,
            maxMembers: group.maxMembers,
            isPrivate: group.isPrivate,
            createdBy: {
                name: group.members.find(m => m.role === "owner")?.user.name || "Unknown",
                email: group.members.find(m => m.role === "owner")?.user.email || ""
            },
            createdAt: group.createdAt.toISOString(),
            nextMeeting: group.meetings[0] ? {
                id: group.meetings[0].id,
                title: group.meetings[0].title,
                scheduledFor: group.meetings[0].scheduledFor.toISOString(),
                duration: group.meetings[0].duration
            } : null,
            tags: [], // You can add tags field to the schema if needed
            memberCount: group._count.members,
            isJoined: group.members.some(m => m.userId === user.id)
        }))

        return NextResponse.json({
            studyGroups: transformedGroups,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        console.error("Error fetching study groups:", error)
        return NextResponse.json({ error: "Failed to fetch study groups" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        let userEmail = session?.user?.email || ""
        if (!userEmail) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) {
                    const u = await prisma.user.findUnique({ where: { id: authToken } })
                    if (u) userEmail = u.email
                }
                if (!userEmail) {
                    const roleCookie = /user-role=([^;]+)/i.exec(cookieHeader)?.[1]
                    if (roleCookie) {
                        const fallbackEmail = roleCookie.toLowerCase() === 'educator' ? 'educator@ict.gov.zw' : 'student@ict.gov.zw'
                        let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                        if (!existing) {
                            existing = await prisma.user.create({
                                data: {
                                    email: fallbackEmail,
                                    name: roleCookie.toLowerCase() === 'educator' ? 'Educator' : 'Student',
                                    passwordHash: 'oauth-user',
                                    role: (roleCookie.toUpperCase() as any),
                                    isActive: true,
                                }
                            })
                        }
                        userEmail = existing.email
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

        const body = await request.json()

        const schema = z.object({
            name: z.string().min(3).max(100),
            description: z.string().min(10).max(500),
            topic: z.string().min(1).max(50),
            maxMembers: z.number().min(2).max(100).default(10),
            isPrivate: z.boolean().default(false)
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten()
            }, { status: 400 })
        }

        const data = parsed.data

        // Create study group with the creator as owner
        const studyGroup = await prisma.studyGroup.create({
            data: {
                name: data.name,
                description: data.description,
                topic: data.topic,
                maxMembers: data.maxMembers,
                isPrivate: data.isPrivate,
                createdById: user.id,
                members: {
                    create: {
                        userId: user.id,
                        role: "owner"
                    }
                }
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        members: true
                    }
                }
            }
        })

        return NextResponse.json({ studyGroup })
    } catch (error) {
        console.error("Error creating study group:", error)
        return NextResponse.json({ error: "Failed to create study group" }, { status: 500 })
    }
}

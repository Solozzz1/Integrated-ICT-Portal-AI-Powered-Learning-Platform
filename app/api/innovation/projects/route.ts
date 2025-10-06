import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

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
                    if (roleCookie && roleCookie.toLowerCase() === 'educator') {
                        // Try to resolve a known educator account by email
                        const fallbackEmail = 'educator@ict.gov.zw'
                        const existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                        if (existing) {
                            userEmail = existing.email
                        } else {
                            // Create a minimal educator user for local environments
                            const created = await prisma.user.create({
                                data: {
                                    email: fallbackEmail,
                                    name: 'Educator',
                                    passwordHash: 'oauth-user',
                                    role: 'EDUCATOR' as any,
                                    isActive: true,
                                }
                            })
                            userEmail = created.email
                        }
                    }
                }
            } catch { /* ignore */ }
        }
        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const url = new URL(request.url)
        const page = parseInt(url.searchParams.get("page") || "1")
        const limit = parseInt(url.searchParams.get("limit") || "20")
        const skip = (page - 1) * limit
        const status = url.searchParams.get("status")
        const category = url.searchParams.get("category")
        const priority = url.searchParams.get("priority")

        const where: any = {}
        if (status && status !== "all") where.status = status
        if (category && category !== "all") where.category = category
        if (priority && priority !== "all") where.priority = priority

        const [total, projects] = await Promise.all([
            prisma.innovationProject.count({ where }),
            prisma.innovationProject.findMany({
                where,
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    },
                    mentor: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    },
                    _count: {
                        select: {
                            submissions: true,
                            reviews: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit
            })
        ])

        return NextResponse.json({
            projects,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        console.error("Error fetching innovation projects:", error)
        return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 })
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
                    if (roleCookie && roleCookie.toLowerCase() === 'educator') {
                        const fallbackEmail = 'educator@ict.gov.zw'
                        let existing = await prisma.user.findUnique({ where: { email: fallbackEmail } })
                        if (!existing) {
                            existing = await prisma.user.create({
                                data: {
                                    email: fallbackEmail,
                                    name: 'Educator',
                                    passwordHash: 'oauth-user',
                                    role: 'EDUCATOR' as any,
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
            title: z.string().min(3, "Title must be at least 3 characters"),
            description: z.string().min(10, "Description must be at least 10 characters"),
            category: z.enum(["mobile-app", "web-app", "iot", "ai", "blockchain", "other"]),
            priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
            tags: z.array(z.string()).default([]),
            imageUrl: z.string().url("Invalid image URL").optional().or(z.literal("")),
            githubUrl: z.string().url("Invalid GitHub URL").optional().or(z.literal("")),
            demoUrl: z.string().url("Invalid demo URL").optional().or(z.literal("")),
            mentorId: z.string().optional(),
            teamMembers: z.array(z.string()).default([]),
            budget: z.number().positive("Budget must be positive").optional(),
            timeline: z.enum(["1-month", "3-months", "6-months", "1-year", "ongoing"]).optional(),
            requirements: z.string().optional(),
            deliverables: z.string().optional()
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            console.error("Validation error:", parsed.error.flatten())
            return NextResponse.json({
                error: "Validation failed",
                details: parsed.error.flatten(),
                message: "Please check your input data and try again"
            }, { status: 400 })
        }

        const data = parsed.data

        // Validate mentor exists if provided
        if (data.mentorId) {
            const mentor = await prisma.user.findUnique({ where: { id: data.mentorId } })
            if (!mentor) {
                return NextResponse.json({ error: "Mentor not found" }, { status: 400 })
            }
        }

        // Validate team members exist
        if (data.teamMembers.length > 0) {
            const teamMembers = await prisma.user.findMany({
                where: { id: { in: data.teamMembers } }
            })
            if (teamMembers.length !== data.teamMembers.length) {
                return NextResponse.json({ error: "Some team members not found" }, { status: 400 })
            }
        }

        // Clean up empty strings for optional URLs
        const cleanedData = {
            ...data,
            imageUrl: data.imageUrl && data.imageUrl.trim() !== "" ? data.imageUrl : null,
            githubUrl: data.githubUrl && data.githubUrl.trim() !== "" ? data.githubUrl : null,
            demoUrl: data.demoUrl && data.demoUrl.trim() !== "" ? data.demoUrl : null,
            authorId: user.id,
            status: "draft"
        }

        console.log("Creating innovation project with data:", cleanedData)

        const project = await prisma.innovationProject.create({
            data: cleanedData,
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                mentor: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        submissions: true,
                        reviews: true
                    }
                }
            }
        })

        console.log("Innovation project created successfully:", project.id)

        // Create notification for project creation (with error handling)
        try {
            await NotificationService.createInnovationNotification(
                user.id,
                project.title,
                "created",
                project.id
            )
            console.log("Notification created for project:", project.id)
        } catch (notificationError) {
            console.error("Error creating notification:", notificationError)
            // Don't fail the request if notification creation fails
        }

        return NextResponse.json({
            project,
            message: "Innovation project created successfully"
        })
    } catch (error) {
        console.error("Error creating innovation project:", error)
        return NextResponse.json({ error: "Failed to create project" }, { status: 500 })
    }
}

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationService } from "@/lib/notifications"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions)
        let userId = (session?.user as any)?.id || ""
        if (!userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) userId = authToken
            } catch { /* ignore */ }
        }
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const resource = await prisma.resource.findUnique({
            where: { id: params.id },
            include: {
                uploadedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                reviews: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true
                            }
                        }
                    },
                    orderBy: { createdAt: "desc" }
                },
                enrollments: {
                    where: { userId },
                    select: {
                        id: true,
                        progress: true,
                        status: true,
                        enrolledAt: true
                    }
                }
            }
        })

        if (!resource) {
            return NextResponse.json({ error: "Resource not found" }, { status: 404 })
        }

        return NextResponse.json({ resource })
    } catch (error) {
        console.error("Error fetching resource:", error)
        return NextResponse.json(
            { error: "Failed to fetch resource" },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions)
        let userId = (session?.user as any)?.id || ""
        if (!userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) userId = authToken
            } catch { /* ignore */ }
        }
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { action } = await request.json()

        if (action === "download") {
            // Increment download count
            await prisma.resource.update({
                where: { id: params.id },
                data: { downloads: { increment: 1 } }
            })

            return NextResponse.json({ success: true })
        }

        if (action === "enroll") {
            // Check if already enrolled
            const existingEnrollment = await prisma.enrollment.findUnique({
                where: {
                    userId_resourceId: {
                        userId,
                        resourceId: params.id
                    }
                }
            })

            if (existingEnrollment) {
                return NextResponse.json({ error: "Already enrolled" }, { status: 400 })
            }

            // Create enrollment
            const enrollment = await prisma.enrollment.create({
                data: {
                    userId,
                    resourceId: params.id,
                    status: "active"
                }
            })

            // Notify the enrolled user
            try {
                await NotificationService.createCourseNotification(
                    userId,
                    "Enrolled in course",
                    "You have been enrolled successfully.",
                    params.id
                )
            } catch { }

            // Notify the resource owner of new enrollment
            try {
                const resource = await prisma.resource.findUnique({ where: { id: params.id } })
                if (resource?.uploadedById && resource.uploadedById !== userId) {
                    await NotificationService.createCourseNotification(
                        resource.uploadedById,
                        "New enrollment",
                        "A user enrolled in your course.",
                        params.id
                    )
                }
            } catch { }

            return NextResponse.json({ enrollment })
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    } catch (error) {
        console.error("Error processing resource action:", error)
        return NextResponse.json(
            { error: "Failed to process action" },
            { status: 500 }
        )
    }
}
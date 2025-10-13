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
                enrollments: userId ? {
                    where: { userId },
                    select: {
                        id: true,
                        progress: true,
                        status: true,
                        enrolledAt: true
                    }
                } : false,
                courseModules: true,
                likes: userId ? {
                    where: { userId },
                    select: {
                        id: true
                    }
                } : false,
                connections: userId ? {
                    where: { userId },
                    select: {
                        id: true,
                        type: true
                    }
                } : false,
                _count: {
                    select: {
                        enrollments: true,
                        reviews: true,
                        likes: true
                    }
                }
            }
        })

        if (!resource || resource.deletedAt) {
            return NextResponse.json({ error: "Resource not found" }, { status: 404 })
        }

        // Only show published resources to non-authenticated users
        if (!userId && resource.status !== "published") {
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

        const { action } = await request.json()

        if (action === "download") {
            // Allow download without authentication for all users
            // Increment download count
            await prisma.resource.update({
                where: { id: params.id },
                data: { downloads: { increment: 1 } }
            })

            return NextResponse.json({ success: true })
        }

        // All other actions require authentication
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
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

        if (action === "like") {
            // Check if already liked
            const existingLike = await prisma.resourceLike.findUnique({
                where: {
                    resourceId_userId: {
                        resourceId: params.id,
                        userId
                    }
                }
            })

            if (existingLike) {
                // Unlike
                await prisma.resourceLike.delete({
                    where: {
                        resourceId_userId: {
                            resourceId: params.id,
                            userId
                        }
                    }
                })
                return NextResponse.json({ liked: false })
            } else {
                // Like
                await prisma.resourceLike.create({
                    data: {
                        resourceId: params.id,
                        userId
                    }
                })
                return NextResponse.json({ liked: true })
            }
        }

        if (action === "connect") {
            const { connectionType } = await request.json()

            // Check if already connected with this type
            const existingConnection = await prisma.resourceConnection.findUnique({
                where: {
                    resourceId_userId_type: {
                        resourceId: params.id,
                        userId,
                        type: connectionType || "bookmark"
                    }
                }
            })

            if (existingConnection) {
                // Remove connection
                await prisma.resourceConnection.delete({
                    where: {
                        resourceId_userId_type: {
                            resourceId: params.id,
                            userId,
                            type: connectionType || "bookmark"
                        }
                    }
                })
                return NextResponse.json({ connected: false })
            } else {
                // Create connection
                await prisma.resourceConnection.create({
                    data: {
                        resourceId: params.id,
                        userId,
                        type: connectionType || "bookmark"
                    }
                })
                return NextResponse.json({ connected: true })
            }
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
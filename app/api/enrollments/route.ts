import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// GET /api/enrollments - Get user's enrollments
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const url = new URL(request.url)
        const status = url.searchParams.get("status") || undefined
        const userId = (session.user as any).id

        const where: any = { userId }
        if (status) {
            where.status = status
        }

        const enrollments = await prisma.enrollment.findMany({
            where,
            include: {
                resource: {
                    include: {
                        uploadedBy: {
                            select: {
                                name: true,
                                email: true
                            }
                        },
                        courseModules: true
                    }
                }
            },
            orderBy: {
                enrolledAt: "desc"
            }
        })

        return NextResponse.json({ enrollments })
    } catch (error) {
        console.error("Error fetching enrollments:", error)
        return NextResponse.json({ error: "Failed to fetch enrollments" }, { status: 500 })
    }
}

// POST /api/enrollments - Enroll in a course
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const schema = z.object({
            resourceId: z.string().min(1, "Resource ID is required"),
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
        }

        const { resourceId } = parsed.data
        const userId = (session.user as any).id

        // Check if resource exists and is a course
        const resource = await prisma.resource.findUnique({
            where: { id: resourceId }
        })

        if (!resource) {
            return NextResponse.json({ error: "Course not found" }, { status: 404 })
        }

        if (resource.status !== "published") {
            return NextResponse.json({ error: "Course is not published" }, { status: 400 })
        }

        // Check if already enrolled
        const existingEnrollment = await prisma.enrollment.findUnique({
            where: {
                userId_resourceId: {
                    userId,
                    resourceId
                }
            }
        })

        if (existingEnrollment) {
            return NextResponse.json({ error: "Already enrolled in this course" }, { status: 400 })
        }

        // Create enrollment
        const enrollment = await prisma.enrollment.create({
            data: {
                userId,
                resourceId,
                status: "active",
                progress: 0
            },
            include: {
                resource: {
                    include: {
                        uploadedBy: {
                            select: {
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        })

        return NextResponse.json({ enrollment }, { status: 201 })
    } catch (error) {
        console.error("Error creating enrollment:", error)
        return NextResponse.json({ error: "Failed to enroll in course" }, { status: 500 })
    }
}

// PATCH /api/enrollments - Update enrollment status/progress
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const schema = z.object({
            enrollmentId: z.string().min(1),
            status: z.enum(["active", "completed", "paused", "dropped"]).optional(),
            progress: z.number().min(0).max(100).optional(),
        })

        const parsed = schema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
        }

        const { enrollmentId, status, progress } = parsed.data
        const userId = (session.user as any).id

        // Verify enrollment belongs to user
        const existingEnrollment = await prisma.enrollment.findUnique({
            where: { id: enrollmentId }
        })

        if (!existingEnrollment || existingEnrollment.userId !== userId) {
            return NextResponse.json({ error: "Enrollment not found" }, { status: 404 })
        }

        const updateData: any = {}
        if (status) updateData.status = status
        if (progress !== undefined) updateData.progress = progress
        if (status === "completed") updateData.completedAt = new Date()

        const enrollment = await prisma.enrollment.update({
            where: { id: enrollmentId },
            data: updateData,
            include: {
                resource: true
            }
        })

        return NextResponse.json({ enrollment })
    } catch (error) {
        console.error("Error updating enrollment:", error)
        return NextResponse.json({ error: "Failed to update enrollment" }, { status: 500 })
    }
}


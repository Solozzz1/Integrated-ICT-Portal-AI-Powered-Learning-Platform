import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/courses/[id] - Get course by ID
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        const userId = session?.user ? (session.user as any).id : null

        const course = await prisma.resource.findUnique({
            where: { id: params.id },
            include: {
                uploadedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                },
                courseModules: {
                    orderBy: { order: "asc" }
                },
                enrollments: userId ? {
                    where: { userId }
                } : undefined,
                reviews: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                            }
                        }
                    },
                    orderBy: {
                        createdAt: "desc"
                    },
                    take: 10
                },
                _count: {
                    select: {
                        enrollments: true,
                        reviews: true,
                    }
                }
            },
        })

        if (!course) {
            return NextResponse.json({ error: "Course not found" }, { status: 404 })
        }

        // Check if user is enrolled
        const isEnrolled = userId && course.enrollments && course.enrollments.length > 0
        const enrollment = isEnrolled ? course.enrollments[0] : null

        // Calculate average rating
        const avgRating = course.reviews.length > 0
            ? course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length
            : 0

        return NextResponse.json({
            course: {
                ...course,
                isEnrolled,
                enrollment,
                averageRating: avgRating,
            }
        })
    } catch (error) {
        console.error("Error fetching course:", error)
        return NextResponse.json({ error: "Failed to fetch course" }, { status: 500 })
    }
}

// PATCH /api/courses/[id] - Update course (admin/educator only)
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        const body = await request.json()
        const { status, ...updateData } = body

        const course = await prisma.resource.update({
            where: { id: params.id },
            data: {
                ...updateData,
                status: status || undefined,
            }
        })

        return NextResponse.json({ course })
    } catch (error) {
        console.error("Error updating course:", error)
        return NextResponse.json({ error: "Failed to update course" }, { status: 500 })
    }
}

// DELETE /api/courses/[id] - Delete course (admin only)
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        await prisma.resource.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting course:", error)
        return NextResponse.json({ error: "Failed to delete course" }, { status: 500 })
    }
}

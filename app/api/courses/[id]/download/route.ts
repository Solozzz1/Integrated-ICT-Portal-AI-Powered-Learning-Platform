import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * Download course materials
 * Accessible to all enrolled users (STUDENT, EDUCATOR, CITIZEN)
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions)
        let userId = (session?.user as any)?.id || ""

        // Cookie fallback for non-NextAuth sessions
        if (!userId) {
            try {
                const cookieHeader = request.headers.get("cookie") || ""
                const authToken = /auth-token=([^;]+)/.exec(cookieHeader)?.[1]
                if (authToken) userId = authToken
            } catch { /* ignore */ }
        }

        if (!userId) {
            return NextResponse.json({
                error: "Unauthorized. Please log in to download course materials."
            }, { status: 401 })
        }

        // Get the course/resource
        const course = await prisma.resource.findUnique({
            where: { id: params.id },
            include: {
                enrollments: {
                    where: { userId }
                },
                courseModules: {
                    orderBy: { order: 'asc' }
                }
            }
        })

        if (!course) {
            return NextResponse.json({ error: "Course not found" }, { status: 404 })
        }

        // Check if user is enrolled
        const isEnrolled = course.enrollments && course.enrollments.length > 0

        if (!isEnrolled) {
            return NextResponse.json({
                error: "You must be enrolled in this course to download materials",
                enrollmentRequired: true
            }, { status: 403 })
        }

        // Increment download count
        await prisma.resource.update({
            where: { id: params.id },
            data: { downloads: { increment: 1 } }
        })

        // Return course materials information
        return NextResponse.json({
            success: true,
            course: {
                id: course.id,
                title: course.title,
                fileUrl: course.fileUrl,
                fileType: course.fileType,
                fileName: course.title,
                downloadable: true
            },
            modules: course.courseModules.map(module => ({
                id: module.id,
                title: module.title,
                order: module.order,
                // Note: Module content is HTML, not downloadable files
                hasContent: !!module.content
            })),
            message: "Download access granted. You can download the main course file."
        })
    } catch (error) {
        console.error("Error processing download:", error)
        return NextResponse.json(
            { error: "Failed to process download request" },
            { status: 500 }
        )
    }
}

/**
 * Track download without returning file data
 * Useful for tracking when files are downloaded directly from public URLs
 */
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

        // Verify enrollment
        const enrollment = await prisma.enrollment.findUnique({
            where: {
                userId_resourceId: {
                    userId,
                    resourceId: params.id
                }
            }
        })

        if (!enrollment) {
            return NextResponse.json({
                error: "You must be enrolled to download course materials"
            }, { status: 403 })
        }

        // Increment download count
        await prisma.resource.update({
            where: { id: params.id },
            data: { downloads: { increment: 1 } }
        })

        return NextResponse.json({ success: true, message: "Download tracked" })
    } catch (error) {
        console.error("Error tracking download:", error)
        return NextResponse.json(
            { error: "Failed to track download" },
            { status: 500 }
        )
    }
}


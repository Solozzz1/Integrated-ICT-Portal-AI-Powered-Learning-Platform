import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser(request)
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
        const userId = user.id

        // Get user's current learning progress
        const enrollments = await prisma.enrollment.findMany({
            where: {
                userId,
                status: "active"
            },
            include: {
                resource: {
                    select: {
                        id: true,
                        title: true,
                        category: true,
                        difficulty: true,
                        duration: true
                    }
                }
            },
            orderBy: { enrolledAt: "desc" },
            take: 10
        })

        // Transform to progress format
        const progress = enrollments.map(enrollment => ({
            id: enrollment.id,
            course: enrollment.resource.title,
            category: enrollment.resource.category,
            difficulty: enrollment.resource.difficulty || "beginner",
            duration: enrollment.resource.duration || "Unknown",
            percentage: Math.round(enrollment.progress),
            enrolledAt: enrollment.enrolledAt,
            lastAccessed: enrollment.progress > 0 ? new Date() : enrollment.enrolledAt,
            resourceId: enrollment.resourceId
        }))

        return NextResponse.json(progress)
    } catch (error) {
        console.error("Error fetching learning progress:", error)
        return NextResponse.json(
            { error: "Failed to fetch learning progress" },
            { status: 500 }
        )
    }
}

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/courses - Get all courses (published resources marked as courses)
export async function GET(request: Request) {
    const url = new URL(request.url)
    const category = url.searchParams.get("category") || undefined
    const difficulty = url.searchParams.get("difficulty") || undefined
    const search = url.searchParams.get("search") || undefined
    const limitParam = url.searchParams.get("limit")
    const offsetParam = url.searchParams.get("offset")
    const take = Math.min(Math.max(parseInt(limitParam || "12", 10) || 12, 1), 100)
    const skip = Math.max(parseInt(offsetParam || "0", 10) || 0, 0)

    const where: any = {
        isCourse: true,
        status: "published", // Only show published courses
    }

    if (category) where.category = category
    if (difficulty) where.difficulty = difficulty
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
        ]
    }

    try {
        const [total, courses] = await Promise.all([
            prisma.resource.count({ where }),
            prisma.resource.findMany({
                where,
                orderBy: { uploadedAt: "desc" },
                take,
                skip,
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
                    enrollments: {
                        select: {
                            userId: true,
                            progress: true,
                            status: true,
                        }
                    },
                    _count: {
                        select: {
                            enrollments: true,
                            reviews: true,
                        }
                    }
                },
            }),
        ])

        return NextResponse.json({ courses, total })
    } catch (error) {
        console.error("Error fetching courses:", error)
        return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
    }
}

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

        // Get user's achievements
        const userAchievements = await prisma.userAchievement.findMany({
            where: { userId },
            include: {
                achievement: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        icon: true,
                        category: true,
                        points: true
                    }
                }
            },
            orderBy: { earnedAt: "desc" }
        })

        // Get available achievements the user hasn't earned yet
        const earnedAchievementIds = userAchievements.map(ua => ua.achievementId)
        const availableAchievements = await prisma.achievement.findMany({
            where: {
                id: { notIn: earnedAchievementIds },
                isActive: true
            },
            orderBy: { points: "asc" }
        })

        const achievements = {
            earned: userAchievements.map(ua => ({
                id: ua.id,
                name: ua.achievement.name,
                description: ua.achievement.description,
                icon: ua.achievement.icon,
                category: ua.achievement.category,
                points: ua.achievement.points,
                earnedAt: ua.earnedAt,
                progress: ua.progress
            })),
            available: availableAchievements.map(achievement => ({
                id: achievement.id,
                name: achievement.name,
                description: achievement.description,
                icon: achievement.icon,
                category: achievement.category,
                points: achievement.points,
                criteria: achievement.criteria
            }))
        }

        return NextResponse.json(achievements)
    } catch (error) {
        console.error("Error fetching achievements:", error)
        return NextResponse.json(
            { error: "Failed to fetch achievements" },
            { status: 500 }
        )
    }
}

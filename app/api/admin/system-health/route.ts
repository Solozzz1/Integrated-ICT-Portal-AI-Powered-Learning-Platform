import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Simulate system health data
        // In a real application, this would connect to monitoring systems
        const systemHealth = {
            status: "healthy" as "healthy" | "warning" | "critical",
            uptime: "99.8%",
            cpuUsage: Math.floor(Math.random() * 30) + 20, // 20-50%
            memoryUsage: Math.floor(Math.random() * 40) + 40, // 40-80%
            storageUsage: Math.floor(Math.random() * 20) + 60, // 60-80%
            responseTime: Math.floor(Math.random() * 100) + 50, // 50-150ms
            lastChecked: new Date().toISOString()
        }

        return NextResponse.json(systemHealth)
    } catch (error) {
        console.error("Error fetching system health:", error)
        return NextResponse.json({ error: "Failed to fetch system health" }, { status: 500 })
    }
}


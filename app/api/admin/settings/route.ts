import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { serverConfig, clientConfig } from "@/lib/config"

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        const role = (session?.user as any)?.role

        if (!session?.user || role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        // Expose only safe, non-secret values
        const settings = {
            baseUrl: serverConfig.baseUrl,
            timezone: serverConfig.timezone,
            storageType: serverConfig.storage.type,
            s3Bucket: serverConfig.storage.s3.bucket,
            s3Region: serverConfig.storage.s3.region,
            zoomConfigured: Boolean(serverConfig.zoom.accountId && serverConfig.zoom.clientId && serverConfig.zoom.clientSecret),
            openAiModel: serverConfig.openAiModel,
            client: clientConfig
        }

        return NextResponse.json({ settings })
    } catch (error) {
        console.error("Error fetching admin settings:", error)
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
    }
}

// Per project policy, configuration must be managed via .env
export async function POST() {
    return NextResponse.json({
        error: "Settings are managed via environment variables. Please update your .env and redeploy."
    }, { status: 400 })
}



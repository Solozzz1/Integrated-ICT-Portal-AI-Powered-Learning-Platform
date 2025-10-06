import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force dynamic rendering
export const dynamic = 'force-dynamic'
export const revalidate = 0
import { serverConfig } from "@/lib/config"

async function getZoomAccessToken(): Promise<string> {
  const accountId = serverConfig.zoom.accountId
  const clientId = serverConfig.zoom.clientId
  const clientSecret = serverConfig.zoom.clientSecret

  if (!accountId || !clientId || !clientSecret) {
    throw new Error("Missing Zoom API credentials")
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")

  const response = await fetch(`https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${accountId}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
  })

  if (!response.ok) {
    throw new Error("Failed to get Zoom access token")
  }

  const data = await response.json()
  return data.access_token
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const role = (session?.user as any)?.role

    if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Fetch meetings from database
    const meetings = await prisma.zoomMeeting.findMany({
      orderBy: { scheduledFor: "asc" },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    })

    // Transform to match expected format
    const formattedMeetings = meetings.map(meeting => ({
      meetingId: meeting.zoomMeetingId || meeting.id,
      topic: meeting.topic,
      startTime: meeting.scheduledFor.toISOString(),
      duration: 60, // Default duration
      joinUrl: meeting.joinUrl,
      startUrl: meeting.startUrl,
      timezone: serverConfig.timezone,
      host: meeting.host,
      id: meeting.id
    }))

    return NextResponse.json({ meetings: formattedMeetings })
  } catch (error) {
    console.error("Error fetching Zoom meetings:", error)
    return NextResponse.json({ meetings: [] }, { status: 200 })
  }
}

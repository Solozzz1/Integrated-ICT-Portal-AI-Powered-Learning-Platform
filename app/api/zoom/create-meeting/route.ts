import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { serverConfig } from "@/lib/config"
import { NotificationService } from "@/lib/notifications"

interface ZoomTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

interface ZoomMeetingRequest {
  topic: string
  type: 2 // Scheduled meeting
  start_time: string
  duration: number
  timezone: string
  settings: {
    host_video: boolean
    participant_video: boolean
    join_before_host: boolean
    mute_upon_entry: boolean
    waiting_room: boolean
    audio: string
  }
}

interface ZoomMeetingResponse {
  id: number
  host_id: string
  topic: string
  type: number
  status: string
  start_time: string
  duration: number
  timezone: string
  join_url: string
  start_url: string
}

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

  const data: ZoomTokenResponse = await response.json()
  return data.access_token
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const roleRaw = (session?.user as any)?.role
    const role = typeof roleRaw === 'string' ? roleRaw.toUpperCase() : roleRaw

    if (!session?.user || (role !== "ADMIN" && role !== "EDUCATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { topic, startTime, duration = 60, hostId, description } = await request.json()

    console.log("Received meeting data:", { topic, startTime, duration, hostId, description })

    if (!topic || !startTime) {
      return NextResponse.json({ error: "Topic and start time are required" }, { status: 400 })
    }

    // Validate start time format and ensure it's in the future
    const meetingStartTime = new Date(startTime)
    const now = new Date()

    if (isNaN(meetingStartTime.getTime())) {
      return NextResponse.json({ error: "Invalid start time format" }, { status: 400 })
    }

    // Allow small clock skew of up to 2 minutes
    const skewMs = 2 * 60 * 1000
    if (meetingStartTime.getTime() <= now.getTime() - skewMs) {
      return NextResponse.json({ error: `Start time must be in the future (now: ${now.toISOString()})` }, { status: 400 })
    }

    // Get the current user
    const user = await prisma.user.findUnique({ where: { email: session.user.email || "" } })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 400 })
    }

    let meetingData: any = {
      meetingId: "local-dev-placeholder",
      topic,
      startTime,
      duration,
      joinUrl: "https://zoom.example/join",
      startUrl: "https://zoom.example/start",
      timezone: serverConfig.timezone,
    }

    if (!serverConfig.zoom.accountId || !serverConfig.zoom.clientId || !serverConfig.zoom.clientSecret) {
      // Safe no-op response when Zoom credentials are missing
      console.log("Zoom credentials not configured, using placeholder meeting data")
    } else {
      try {
        // Get access token
        const accessToken = await getZoomAccessToken()

        // Create meeting request
        const zoomMeetingData: ZoomMeetingRequest = {
          topic,
          type: 2,
          start_time: startTime,
          duration,
          timezone: serverConfig.timezone,
          settings: {
            host_video: true,
            participant_video: true,
            join_before_host: false,
            mute_upon_entry: true,
            waiting_room: true,
            audio: "both",
          },
        }

        // Create meeting via Zoom API
        const response = await fetch("https://api.zoom.us/v2/users/me/meetings", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(zoomMeetingData),
        })

        if (response.ok) {
          const meeting: ZoomMeetingResponse = await response.json()
          meetingData = {
            meetingId: meeting.id.toString(),
            topic: meeting.topic,
            startTime: meeting.start_time,
            duration: meeting.duration,
            joinUrl: meeting.join_url,
            startUrl: meeting.start_url,
            timezone: meeting.timezone,
          }
        } else {
          console.error("Failed to create Zoom meeting, using placeholder data")
        }
      } catch (zoomError) {
        console.error("Zoom integration error, falling back to placeholder:", zoomError)
        // keep placeholder meetingData
      }
    }

    // Save meeting to database
    const savedMeeting = await prisma.zoomMeeting.create({
      data: {
        topic: meetingData.topic,
        description: description || "",
        zoomMeetingId: meetingData.meetingId,
        startUrl: meetingData.startUrl,
        joinUrl: meetingData.joinUrl,
        hostId: user.id,
        scheduledFor: meetingStartTime,
        duration: duration,
        status: 'scheduled',
        category: 'general',
        maxParticipants: 100,
        tags: [],
      },
    })

    // Send notifications to all users about the new meeting
    try {
      await NotificationService.broadcastMeetingNotification(
        meetingData.topic,
        'scheduled',
        savedMeeting.id,
        meetingStartTime
      )
    } catch (error) {
      console.error("Error sending meeting notifications:", error)
      // Don't fail the request if notifications fail
    }

    return NextResponse.json({
      ...meetingData,
      id: savedMeeting.id,
    })
  } catch (error) {
    console.error("Error creating Zoom meeting:", error)
    return NextResponse.json({ error: "Failed to create Zoom meeting" }, { status: 500 })
  }
}

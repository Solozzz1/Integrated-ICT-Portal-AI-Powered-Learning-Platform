import { type NextRequest, NextResponse } from "next/server"
import { serverConfig } from "@/lib/config"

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
    const { topic, startTime, duration = 60, hostId } = await request.json()

    if (!topic || !startTime) {
      return NextResponse.json({ error: "Topic and start time are required" }, { status: 400 })
    }

    if (!serverConfig.zoom.accountId || !serverConfig.zoom.clientId || !serverConfig.zoom.clientSecret) {
      // Safe no-op response when Zoom credentials are missing
      return NextResponse.json(
        {
          meetingId: "local-dev-placeholder",
          topic,
          startTime,
          duration,
          joinUrl: "https://zoom.example/join",
          startUrl: "https://zoom.example/start",
          timezone: serverConfig.timezone,
        },
        { status: 200 },
      )
    }

    // Get access token
    const accessToken = await getZoomAccessToken()

    // Create meeting request
    const meetingData: ZoomMeetingRequest = {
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
      body: JSON.stringify(meetingData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Zoom API error: ${errorData.message || "Unknown error"}`)
    }

    const meeting: ZoomMeetingResponse = await response.json()

    return NextResponse.json({
      meetingId: meeting.id.toString(),
      topic: meeting.topic,
      startTime: meeting.start_time,
      duration: meeting.duration,
      joinUrl: meeting.join_url,
      startUrl: meeting.start_url,
      timezone: meeting.timezone,
    })
  } catch (error) {
    console.error("Error creating Zoom meeting:", error)
    return NextResponse.json({ error: "Failed to create Zoom meeting" }, { status: 200 })
  }
}

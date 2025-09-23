import { type NextRequest, NextResponse } from "next/server"

interface ZoomMeetingRequest {
  topic: string
  startTime: string
  duration: number
}

async function getZoomAccessToken(): Promise<string> {
  const accountId = process.env.ZOOM_ACCOUNT_ID
  const clientId = process.env.ZOOM_CLIENT_ID
  const clientSecret = process.env.ZOOM_CLIENT_SECRET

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

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const postId = params.id
    const { topic, startTime, duration = 60 } = await request.json()

    if (!topic || !startTime) {
      return NextResponse.json({ error: "Topic and start time are required" }, { status: 400 })
    }

    // Get access token
    const accessToken = await getZoomAccessToken()

    // Create meeting request
    const meetingData = {
      topic: `Forum Discussion: ${topic}`,
      type: 2,
      start_time: startTime,
      duration,
      timezone: "Africa/Harare",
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

    const meeting = await response.json()

    // In a real app, you would save this meeting info to your database
    // associated with the forum post ID

    return NextResponse.json({
      postId,
      meetingId: meeting.id.toString(),
      topic: meeting.topic,
      startTime: meeting.start_time,
      duration: meeting.duration,
      joinUrl: meeting.join_url,
      startUrl: meeting.start_url,
      timezone: meeting.timezone,
    })
  } catch (error) {
    console.error("Error creating forum Zoom meeting:", error)
    return NextResponse.json({ error: "Failed to create Zoom meeting for forum post" }, { status: 500 })
  }
}

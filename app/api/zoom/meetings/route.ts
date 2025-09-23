import { type NextRequest, NextResponse } from "next/server"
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
    if (!serverConfig.zoom.accountId || !serverConfig.zoom.clientId || !serverConfig.zoom.clientSecret) {
      return NextResponse.json({ meetings: [] }, { status: 200 })
    }

    const accessToken = await getZoomAccessToken()

    const response = await fetch("https://api.zoom.us/v2/users/me/meetings?type=scheduled", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch meetings")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching Zoom meetings:", error)
    return NextResponse.json({ meetings: [] }, { status: 200 })
  }
}

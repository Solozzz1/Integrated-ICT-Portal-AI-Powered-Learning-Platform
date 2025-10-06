import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { serverConfig } from "@/lib/config"

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { fileName, contentType, category } = await request.json()
        if (!fileName || !contentType) {
            return NextResponse.json({ error: "Missing fileName/contentType" }, { status: 400 })
        }

        // Validate file type
        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "text/plain",
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "video/mp4",
            "video/webm",
        ]

        if (!allowedTypes.includes(contentType)) {
            return NextResponse.json({ error: "File type not allowed" }, { status: 400 })
        }

        if (serverConfig.storage.type === "s3" && serverConfig.storage.s3.bucket) {
            // S3 upload logic would go here
            // For now, fall back to local storage
            console.log("S3 storage configured but not implemented yet, using local storage")
        }

        // Generate unique filename
        const timestamp = Date.now()
        const randomString = Math.random().toString(36).substring(2, 15)
        const fileExtension = fileName.split(".").pop()
        const uniqueFileName = `${timestamp}-${randomString}.${fileExtension}`

        // Use local file storage
        return NextResponse.json({
            success: true,
            uploadUrl: `/api/uploads/upload`,
            fileUrl: `/uploads/${category || 'general'}/${uniqueFileName}`,
            fields: {
                category: category || 'general',
                fileName: uniqueFileName
            }
        })
    } catch (error) {
        console.error("Presign error:", error)
        return NextResponse.json({ error: "Failed to generate upload URL" }, { status: 500 })
    }
}




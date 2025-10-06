// Centralized configuration sourced from environment variables

// Helper function to validate and normalize URLs
function validateUrl(url: string, fallback: string = "http://localhost:3000"): string {
    try {
        new URL(url)
        return url
    } catch (error) {
        console.warn(`Invalid URL provided: ${url}, falling back to ${fallback}`)
        return fallback
    }
}

export const serverConfig = {
    baseUrl: validateUrl(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
    openAiApiKey: process.env.OPENAI_API_KEY,
    openAiModel: process.env.OPENAI_MODEL || "gpt-3.5-turbo",
    zoom: {
        accountId: process.env.ZOOM_ACCOUNT_ID,
        clientId: process.env.ZOOM_CLIENT_ID,
        clientSecret: process.env.ZOOM_CLIENT_SECRET,
    },
    timezone: process.env.TIMEZONE || "Africa/Harare",
    storage: {
        type: process.env.STORAGE_TYPE || "local", // "local" or "s3"
        s3: {
            bucket: process.env.S3_BUCKET,
            region: process.env.S3_REGION,
            accessKeyId: process.env.S3_ACCESS_KEY_ID,
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
            endpoint: process.env.S3_ENDPOINT, // For custom S3-compatible services
        },
    },
}

// Values safe for the browser (must be prefixed with NEXT_PUBLIC_)
export const clientConfig = {
    baseUrl: validateUrl(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
    timezone: process.env.NEXT_PUBLIC_TIMEZONE || process.env.TIMEZONE || "Africa/Harare",
}



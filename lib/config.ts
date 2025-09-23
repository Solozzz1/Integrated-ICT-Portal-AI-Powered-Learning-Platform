// Centralized configuration sourced from environment variables

export const serverConfig = {
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001",
    openAiApiKey: process.env.OPENAI_API_KEY,
    openAiModel: process.env.OPENAI_MODEL || "gpt-3.5-turbo",
    zoom: {
        accountId: process.env.ZOOM_ACCOUNT_ID,
        clientId: process.env.ZOOM_CLIENT_ID,
        clientSecret: process.env.ZOOM_CLIENT_SECRET,
    },
    timezone: process.env.TIMEZONE || "Africa/Harare",
}

// Values safe for the browser (must be prefixed with NEXT_PUBLIC_)
export const clientConfig = {
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001",
    timezone: process.env.NEXT_PUBLIC_TIMEZONE || process.env.TIMEZONE || "Africa/Harare",
}



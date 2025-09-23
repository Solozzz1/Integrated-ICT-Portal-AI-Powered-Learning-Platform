import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { AuthProvider } from "@/components/auth/auth-provider"
import { ErrorBoundary } from "@/components/error-boundary"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Zimbabwe ICT Portal - Digital Learning & Innovation Hub",
  description:
    "Comprehensive ICT portal for Zimbabwe's digital transformation, education, and innovation initiatives. Access learning resources, forums, AI assistance, and stay updated with ICT developments.",
  keywords: [
    "Zimbabwe ICT",
    "digital learning",
    "technology education",
    "innovation hub",
    "AI assistant",
    "programming courses",
    "cybersecurity",
  ],
  authors: [{ name: "Zimbabwe ICT Portal Team" }],
  creator: "Zimbabwe ICT Portal",
  publisher: "Zimbabwe ICT Portal",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001"),
  openGraph: {
    title: "Zimbabwe ICT Portal - Digital Learning & Innovation Hub",
    description:
      "Comprehensive ICT portal for Zimbabwe's digital transformation, education, and innovation initiatives",
    url: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001",
    siteName: "Zimbabwe ICT Portal",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zimbabwe ICT Portal - Digital Learning & Innovation Hub",
    description:
      "Comprehensive ICT portal for Zimbabwe's digital transformation, education, and innovation initiatives",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${inter.variable} ${jetbrainsMono.variable}`}>
        <ErrorBoundary>
          <AuthProvider>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
                </div>
              }
            >
              {children}
            </Suspense>
          </AuthProvider>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  )
}

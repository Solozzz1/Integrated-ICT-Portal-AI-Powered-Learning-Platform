"use client"

import { Suspense, type ReactNode } from "react"
import { SessionProvider } from "next-auth/react"
import { AuthProvider } from "@/components/auth/auth-provider"
import { ErrorBoundary } from "@/components/error-boundary"

interface AppProvidersProps {
    children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
    return (
        <ErrorBoundary>
            <SessionProvider>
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
            </SessionProvider>
        </ErrorBoundary>
    )
}



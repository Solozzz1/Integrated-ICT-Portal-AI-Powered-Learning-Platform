"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function ZimbabweICTPortal() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && !isLoading) {
            if (!user) {
                router.push("/login")
            } else {
                // Redirect to role-specific dashboard
                if (user.role === "educator") {
                    router.push("/educator")
                } else if (user.role === "admin") {
                    router.push("/admin")
                } else {
                    router.push("/dashboard")
                }
            }
        }
    }, [user, isLoading, router, mounted])

    if (!mounted || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Zimbabwe ICT Portal...</p>
                </div>
            </div>
        )
    }

    return null // Will redirect
}

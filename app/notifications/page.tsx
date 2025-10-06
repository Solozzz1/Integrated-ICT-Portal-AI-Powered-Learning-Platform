"use client"

import { useAuth } from "@/components/auth/auth-provider"
import NotificationCenter from "@/components/notifications/notification-center"
import Sidebar from "@/components/navigation/sidebar"
import { useState } from "react"

export default function NotificationsPage() {
    const { user, isLoading } = useAuth()
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading notifications...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
                    <p>Please log in to view your notifications.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                {/* Sidebar */}
                <Sidebar
                    user={user}
                    isCollapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                />

                {/* Main Content */}
                <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
                    <div className="p-6">
                        <NotificationCenter />
                    </div>
                </div>
            </div>
        </div>
    )
}

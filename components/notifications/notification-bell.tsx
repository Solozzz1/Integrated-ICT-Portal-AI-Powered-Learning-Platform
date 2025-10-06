"use client"

import { useState, useEffect } from "react"
import { Bell, BellRing } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface Notification {
    id: string
    title: string
    message: string
    type: "course_update" | "achievement" | "forum_reply" | "study_group" | "deadline" | "system" | "innovation"
    isRead: boolean
    createdAt: string
    data?: any
}

interface NotificationBellProps {
    userId: string
}

export function NotificationBell({ userId }: NotificationBellProps) {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        loadNotifications()
        // Set up polling for real-time updates
        const interval = setInterval(loadNotifications, 30000) // Poll every 30 seconds
        return () => clearInterval(interval)
    }, [userId])

    const loadNotifications = async () => {
        try {
            const res = await fetch("/api/dashboard/notifications")
            if (res.ok) {
                const data = await res.json()
                const notifications = data.notifications || data
                setNotifications(notifications.slice(0, 5)) // Show only latest 5
                setUnreadCount(notifications.filter((n: Notification) => !n.isRead).length)
            }
        } catch (error) {
            console.error("Error loading notifications:", error)
        } finally {
            setLoading(false)
        }
    }

    const markAsRead = async (notificationId: string) => {
        try {
            const res = await fetch(`/api/dashboard/notifications/${notificationId}/read`, {
                method: "PATCH"
            })
            if (res.ok) {
                setNotifications(prev => prev.map(n =>
                    n.id === notificationId ? { ...n, isRead: true } : n
                ))
                setUnreadCount(prev => Math.max(0, prev - 1))
            }
        } catch (error) {
            console.error("Error marking notification as read:", error)
        }
    }

    const handleNotificationClick = (notification: Notification) => {
        if (!notification.isRead) {
            markAsRead(notification.id)
        }
        if (notification.data?.courseId) {
            router.push(`/resources/${notification.data.courseId}`)
        } else if (notification.type === "achievement") {
            router.push("/profile")
        } else if (notification.type === "forum_reply") {
            router.push("/forum")
        } else if (notification.type === "study_group") {
            router.push("/study-groups")
        } else if (notification.type === "innovation") {
            router.push("/innovation")
        }
    }

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

        if (diffInMinutes < 1) return "Just now"
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
        return `${Math.floor(diffInMinutes / 1440)}d ago`
    }

    const getNotificationIcon = (type: string) => {
        if (type === "achievement") return "🏆"
        if (type === "course_update") return "📚"
        if (type === "forum_reply") return "💬"
        if (type === "study_group") return "👥"
        if (type === "innovation") return "💡"
        if (type === "deadline") return "⚠️"
        if (type === "system") return "ℹ️"
        return "ℹ️"
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="relative">
                    {unreadCount > 0 ? (
                        <BellRing className="h-5 w-5 text-primary" />
                    ) : (
                        <Bell className="h-5 w-5" />
                    )}
                    {unreadCount > 0 && (
                        <Badge
                            variant="destructive"
                            className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                        >
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <div className="p-3 border-b">
                    <h4 className="font-semibold">Notifications</h4>
                    <p className="text-sm text-muted-foreground">
                        {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
                    </p>
                </div>

                <ScrollArea className="h-80">
                    {loading ? (
                        <div className="p-4 text-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                        </div>
                    ) : notifications.length > 0 ? (
                        <div className="p-2">
                            {notifications.map((notification) => (
                                <Card
                                    key={notification.id}
                                    className={`mb-2 cursor-pointer transition-colors hover:bg-gray-50 ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''
                                        }`}
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <CardContent className="p-3">
                                        <div className="flex items-start gap-2">
                                            <span className="text-lg">
                                                {getNotificationIcon(notification.type)}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <h5 className={`font-medium text-sm ${!notification.isRead ? 'text-blue-900' : 'text-gray-900'
                                                    }`}>
                                                    {notification.title}
                                                </h5>
                                                <p className={`text-xs mt-1 line-clamp-2 ${!notification.isRead ? 'text-blue-700' : 'text-gray-600'
                                                    }`}>
                                                    {notification.message}
                                                </p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatTimeAgo(notification.createdAt)}
                                                    </span>
                                                    {!notification.isRead && (
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="p-4 text-center">
                            <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No notifications</p>
                        </div>
                    )}
                </ScrollArea>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push('/notifications')}
                >
                    View all notifications
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

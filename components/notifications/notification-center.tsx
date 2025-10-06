"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Bell,
    CheckCircle,
    AlertCircle,
    Info,
    Star,
    MessageSquare,
    BookOpen,
    Users,
    Calendar,
    X,
    Settings,
    CheckCircle2,
    Trash2
} from "lucide-react"

interface Notification {
    id: string
    title: string
    message: string
    type: "course_update" | "achievement" | "forum_reply" | "study_group" | "deadline" | "system" | "innovation"
    isRead: boolean
    createdAt: string
    data?: any
}

export default function NotificationCenter() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("all")

    useEffect(() => {
        loadNotifications()
    }, [])

    const loadNotifications = async () => {
        try {
            setLoading(true)
            const res = await fetch("/api/dashboard/notifications")
            if (res.ok) {
                const data = await res.json()
                setNotifications(data.notifications || data || [])
            } else {
                console.error("Failed to load notifications")
                setNotifications([])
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
            } else {
                // Fallback: update locally if API fails
                setNotifications(prev => prev.map(n =>
                    n.id === notificationId ? { ...n, isRead: true } : n
                ))
            }
        } catch (error) {
            console.error("Error marking notification as read:", error)
            // Fallback: update locally
            setNotifications(prev => prev.map(n =>
                n.id === notificationId ? { ...n, isRead: true } : n
            ))
        }
    }

    const markAllAsRead = async () => {
        try {
            const res = await fetch("/api/dashboard/notifications/read-all", {
                method: "PATCH"
            })
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
            } else {
                // Fallback: update locally if API fails
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
            }
        } catch (error) {
            console.error("Error marking all notifications as read:", error)
            // Fallback: update locally
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        }
    }

    const deleteNotification = async (notificationId: string) => {
        try {
            const res = await fetch(`/api/dashboard/notifications/${notificationId}`, {
                method: "DELETE"
            })
            if (res.ok) {
                setNotifications(prev => prev.filter(n => n.id !== notificationId))
            } else {
                // Fallback: update locally if API fails
                setNotifications(prev => prev.filter(n => n.id !== notificationId))
            }
        } catch (error) {
            console.error("Error deleting notification:", error)
            // Fallback: update locally
            setNotifications(prev => prev.filter(n => n.id !== notificationId))
        }
    }

    const getNotificationIcon = (type: string) => {
        if (type === "achievement") return <Star className="h-4 w-4 text-yellow-500" />
        if (type === "course_update") return <BookOpen className="h-4 w-4 text-blue-500" />
        if (type === "forum_reply") return <MessageSquare className="h-4 w-4 text-green-500" />
        if (type === "study_group") return <Users className="h-4 w-4 text-purple-500" />
        if (type === "innovation") return <Bell className="h-4 w-4 text-orange-500" />
        if (type === "deadline") return <AlertCircle className="h-4 w-4 text-red-500" />
        if (type === "system") return <Info className="h-4 w-4 text-blue-500" />
        return <Info className="h-4 w-4 text-blue-500" />
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case "achievement": return "border-l-yellow-500"
            case "course_update": return "border-l-blue-500"
            case "forum_reply": return "border-l-green-500"
            case "study_group": return "border-l-purple-500"
            case "innovation": return "border-l-orange-500"
            case "deadline": return "border-l-red-500"
            case "system": return "border-l-blue-500"
            default: return "border-l-blue-500"
        }
    }

    const filteredNotifications = notifications.filter(notification => {
        if (activeTab === "all") return true
        if (activeTab === "unread") return !notification.isRead
        return notification.type === activeTab
    })

    const unreadCount = notifications.filter(n => !n.isRead).length

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

        if (diffInMinutes < 1) return "Just now"
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
        return `${Math.floor(diffInMinutes / 1440)}d ago`
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Bell className="h-6 w-6 text-primary" />
                    <div>
                        <h2 className="text-2xl font-bold">Notifications</h2>
                        <p className="text-muted-foreground">
                            {unreadCount > 0 ? `${unreadCount} unread notifications` : "All caught up!"}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <Button variant="outline" size="sm" onClick={markAllAsRead}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Mark All Read
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.location.href = '/notifications/settings'}
                    >
                        <Settings className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="unread">Unread</TabsTrigger>
                    <TabsTrigger value="course_update">Courses</TabsTrigger>
                    <TabsTrigger value="forum_reply">Forum</TabsTrigger>
                    <TabsTrigger value="study_group">Groups</TabsTrigger>
                    <TabsTrigger value="system">System</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="space-y-4">
                    <ScrollArea className="h-[600px]">
                        {filteredNotifications.length > 0 ? (
                            <div className="space-y-3">
                                {filteredNotifications.map((notification) => (
                                    <Card
                                        key={notification.id}
                                        className={`transition-all hover:shadow-md ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''} ${getTypeColor(notification.type)} border-l-4`}
                                    >
                                        <CardContent className="p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex-shrink-0 mt-1">
                                                    {getNotificationIcon(notification.type)}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <h4 className={`font-medium ${!notification.isRead ? 'text-blue-900' : 'text-gray-900'}`}>
                                                                {notification.title}
                                                            </h4>
                                                            <p className={`text-sm mt-1 ${!notification.isRead ? 'text-blue-700' : 'text-gray-600'}`}>
                                                                {notification.message}
                                                            </p>
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <span className="text-xs text-muted-foreground">
                                                                    {formatTimeAgo(notification.createdAt)}
                                                                </span>
                                                                <Badge variant="outline" className="text-xs">
                                                                    {notification.type.replace('_', ' ')}
                                                                </Badge>
                                                                {!notification.isRead && (
                                                                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                                                                        New
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-1 ml-2">
                                                            {!notification.isRead && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => markAsRead(notification.id)}
                                                                    className="h-8 w-8 p-0"
                                                                >
                                                                    <CheckCircle className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => deleteNotification(notification.id)}
                                                                className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {notification.data?.courseId && (
                                                        <div className="mt-3">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    window.location.href = `/resources/${notification.data.courseId}`
                                                                }}
                                                            >
                                                                View Course
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">No notifications</h3>
                                <p className="text-muted-foreground">
                                    {activeTab === "unread"
                                        ? "You're all caught up! No unread notifications."
                                        : "No notifications in this category."
                                    }
                                </p>
                            </div>
                        )}
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        </div>
    )
}

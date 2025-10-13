"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
    LayoutDashboard,
    BookOpen,
    Newspaper,
    MessageSquare,
    Bot,
    Lightbulb,
    Users,
    Calendar,
    User,
    Settings,
    Bell,
    BarChart3,
    ChevronLeft,
    ChevronRight,
    Home,
    GraduationCap,
    Zap,
    Globe,
    LogOut,
    Database,
    FileText,
    Video,
    Shield,
    Activity,
    TrendingUp,
    AlertTriangle,
    Wrench,
    HardDrive
} from "lucide-react"

interface NavigationItem {
    name: string
    href: string
    icon: any
    isActive: boolean
    badge?: number
}

interface SidebarProps {
    user: any
    unreadNotifications?: number
    isCollapsed?: boolean
    onToggle?: () => void
    onLogout?: () => void
}

export default function Sidebar({ user, unreadNotifications = 0, isCollapsed = false, onToggle, onLogout }: SidebarProps) {
    const router = useRouter()
    const pathname = usePathname()

    const navigationItems: { title: string; items: NavigationItem[] }[] = [
        {
            title: "Learning Hub",
            items: [
                {
                    name: "Dashboard",
                    href: "/",
                    icon: LayoutDashboard,
                    isActive: pathname === "/"
                },
                {
                    name: "Learning Resources",
                    href: "/resources",
                    icon: BookOpen,
                    isActive: pathname.startsWith("/resources")
                },
                {
                    name: "News & Updates",
                    href: "/news",
                    icon: Newspaper,
                    isActive: pathname.startsWith("/news")
                },
                {
                    name: "Discussion Forum",
                    href: "/forum",
                    icon: MessageSquare,
                    isActive: pathname.startsWith("/forum")
                }
            ]
        },
        {
            title: "AI & Innovation",
            items: [
                {
                    name: "AI Assistant",
                    href: "/ai-assistant",
                    icon: Bot,
                    isActive: pathname.startsWith("/ai-assistant")
                },
                {
                    name: "Innovation Hub",
                    href: "/innovations",
                    icon: Lightbulb,
                    isActive: pathname.startsWith("/innovations")
                },
                {
                    name: "Study Groups",
                    href: "/study-groups",
                    icon: Users,
                    isActive: pathname.startsWith("/study-groups")
                },
                {
                    name: "Virtual Meetings",
                    href: "/meetings",
                    icon: Calendar,
                    isActive: pathname.startsWith("/meetings")
                }
            ]
        }
    ]

    const profileItems: NavigationItem[] = [
        {
            name: "My Profile",
            href: "/profile",
            icon: User,
            isActive: pathname.startsWith("/profile")
        },
        {
            name: "Learning Progress",
            href: "/profile/student",
            icon: BarChart3,
            isActive: pathname === "/profile/student"
        },
        {
            name: "Notifications",
            href: "/notifications",
            icon: Bell,
            isActive: pathname.startsWith("/notifications"),
            badge: unreadNotifications > 0 ? unreadNotifications : undefined
        }
    ]

    const adminItems = user?.role === "admin" ? [
        {
            name: "Admin Overview",
            href: "/admin",
            icon: LayoutDashboard,
            isActive: pathname === "/admin"
        },
        {
            name: "User Management",
            href: "/admin/users",
            icon: Users,
            isActive: pathname.startsWith("/admin/users")
        },
        {
            name: "Content Management",
            href: "/admin/resources",
            icon: BookOpen,
            isActive: pathname.startsWith("/admin/resources")
        },
        {
            name: "News Management",
            href: "/admin/news",
            icon: Newspaper,
            isActive: pathname.startsWith("/admin/news")
        },
        {
            name: "Analytics",
            href: "/admin/analytics",
            icon: BarChart3,
            isActive: pathname.startsWith("/admin/analytics")
        },
        {
            name: "Zoom Meetings",
            href: "/admin/zoom",
            icon: Video,
            isActive: pathname.startsWith("/admin/zoom")
        },
        {
            name: "Innovation Lab",
            href: "/admin/innovation",
            icon: Lightbulb,
            isActive: pathname.startsWith("/admin/innovation")
        },
        {
            name: "File Management",
            href: "/admin/files",
            icon: HardDrive,
            isActive: pathname.startsWith("/admin/files")
        },
        {
            name: "System Settings",
            href: "/admin/settings",
            icon: Settings,
            isActive: pathname.startsWith("/admin/settings")
        }
    ] : []

    const educatorItems = user?.role === "educator" ? [
        {
            name: "Educator Dashboard",
            href: "/educator",
            icon: GraduationCap,
            isActive: pathname.startsWith("/educator")
        }
    ] : []

    const handleNavigation = (href: string) => {
        router.push(href)
    }

    return (
        <div className={`${isCollapsed ? 'w-16' : 'w-64'} transition-all duration-300 border-r border-border bg-card flex flex-col`}>
            {/* Header */}
            <div className="p-4 border-b border-border ui-gradient-primary text-white">
                <div className="flex items-center justify-between">
                    {!isCollapsed && (
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm border">
                                <img
                                    src="/zimbabwe-coat-of-arms.jpg"
                                    alt="Zimbabwe Coat of Arms"
                                    className="h-6 w-6 object-contain"
                                />
                            </div>
                            <div>
                                <h2 className="font-bold text-sm">Zimbabwe ICT Portal</h2>
                                <p className="text-xs text-white/80">Digital Learning Hub</p>
                            </div>
                        </div>
                    )}
                    <Button
                        variant="primaryOutline"
                        size="sm"
                        onClick={onToggle}
                        className="h-8 w-8 p-0"
                    >
                        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </Button>
                </div>
            </div>

            {/* Navigation */}
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-6">
                    {navigationItems.map((section) => (
                        <div key={section.title}>
                            {!isCollapsed && (
                                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                    {section.title}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {section.items.map((item) => (
                                    <Button
                                        key={item.name}
                                        variant={item.isActive ? "secondary" : "ghost"}
                                        className={`w-full justify-start ${isCollapsed ? 'px-2' : 'px-3'}`}
                                        onClick={() => handleNavigation(item.href)}
                                    >
                                        <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
                                        {!isCollapsed && (
                                            <>
                                                <span className="flex-1 text-left">{item.name}</span>
                                                {item.badge && (
                                                    <Badge variant="destructive" className="ml-2">
                                                        {item.badge}
                                                    </Badge>
                                                )}
                                            </>
                                        )}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Profile Section */}
                    <div>
                        {!isCollapsed && (
                            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                Profile
                            </h3>
                        )}
                        <div className="space-y-1">
                            {profileItems.map((item) => (
                                <Button
                                    key={item.name}
                                    variant={item.isActive ? "secondary" : "ghost"}
                                    className={`w-full justify-start ${isCollapsed ? 'px-2' : 'px-3'}`}
                                    onClick={() => handleNavigation(item.href)}
                                >
                                    <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
                                    {!isCollapsed && (
                                        <>
                                            <span className="flex-1 text-left">{item.name}</span>
                                            {item.badge && (
                                                <Badge variant="destructive" className="ml-2">
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </>
                                    )}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Educator Section */}
                    {educatorItems.length > 0 && (
                        <div>
                            {!isCollapsed && (
                                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                    Teaching
                                </h3>
                            )}
                            <div className="space-y-1">
                                {educatorItems.map((item) => (
                                    <Button
                                        key={item.name}
                                        variant={item.isActive ? "secondary" : "ghost"}
                                        className={`w-full justify-start ${isCollapsed ? 'px-2' : 'px-3'}`}
                                        onClick={() => handleNavigation(item.href)}
                                    >
                                        <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
                                        {!isCollapsed && (
                                            <span className="flex-1 text-left">{item.name}</span>
                                        )}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Admin Section */}
                    {adminItems.length > 0 && (
                        <div>
                            {!isCollapsed && (
                                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                    Administration
                                </h3>
                            )}
                            <div className="space-y-1">
                                {adminItems.map((item) => (
                                    <Button
                                        key={item.name}
                                        variant={item.isActive ? "secondary" : "ghost"}
                                        className={`w-full justify-start ${isCollapsed ? 'px-2' : 'px-3'}`}
                                        onClick={() => handleNavigation(item.href)}
                                    >
                                        <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
                                        {!isCollapsed && (
                                            <span className="flex-1 text-left">{item.name}</span>
                                        )}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* User Info */}
            <div className="p-4 border-t border-border">
                {!isCollapsed ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
                                <p className="text-xs text-muted-foreground truncate">{user?.email || "user@example.com"}</p>
                                <Badge variant="outline" className="text-xs mt-1">
                                    {user?.role || "student"}
                                </Badge>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => router.push("/ai-assistant")}
                            >
                                <Bot className="h-4 w-4 mr-2" />
                                AI Chat
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onLogout}
                                className="flex-1"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                            <User className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push("/ai-assistant")}
                                className="w-full"
                            >
                                <Bot className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onLogout}
                                className="w-full"
                            >
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

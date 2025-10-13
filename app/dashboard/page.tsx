"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChatWidget } from "@/components/ai/chat-widget"
import NotificationCenter from "@/components/notifications/notification-center"
import { NotificationBell } from "@/components/notifications/notification-bell"
import ProgressTracker from "@/components/learning/progress-tracker"
import NewsFeed from "@/components/news/news-feed"
import ResourceRecommendations from "@/components/learning/resource-recommendations"
import Sidebar from "@/components/navigation/sidebar"
import Hero from "@/components/hero"
import {
    Activity,
    AlertTriangle,
    BookOpen,
    CheckCircle,
    Database,
    LogOut,
    MessageSquare,
    Network,
    Newspaper,
    User,
    Bot as Robot,
    Shield,
    Users,
    Wifi,
    Zap,
    Settings,
    Bell,
    BarChart3,
    TrendingUp,
    Award,
    Clock,
    Target
} from "lucide-react"

export default function DashboardPage() {
    const { user, logout, isLoading } = useAuth()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [activeTab, setActiveTab] = useState("overview")
    const [dashboardData, setDashboardData] = useState({
        stats: {
            activeLearners: 0,
            learningResources: 0,
            forumDiscussions: 0,
            systemUptime: 0
        },
        recentActivity: [],
        learningProgress: [],
        upcomingEvents: [],
        achievements: [],
        notifications: []
    })
    const [news, setNews] = useState<any[]>([])
    const [innovations, setInnovations] = useState<any[]>([])
    const [studyGroups, setStudyGroups] = useState<any[]>([])
    const [publicMeetings, setPublicMeetings] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && !isLoading && !user) {
            router.push("/login")
        }
    }, [user, isLoading, router, mounted])

    useEffect(() => {
        if (mounted && user) {
            // Redirect educators to their dedicated dashboard
            if (user.role === "educator") {
                router.push("/educator")
                return
            }

            // Redirect admins to admin dashboard
            if (user.role === "admin") {
                router.push("/admin")
                return
            }

            loadDashboardData()
            initializeNotifications()
        }
    }, [mounted, user, router])

    const initializeNotifications = async () => {
        try {
            const response = await fetch("/api/notifications/initialize", {
                method: "POST",
                credentials: "include"
            })
            if (!response.ok && response.status !== 401) {
                console.error("Error initializing notifications:", response.statusText)
            }
        } catch (error) {
            console.error("Error initializing notifications:", error)
        }
    }

    const loadDashboardData = async () => {
        try {
            setLoading(true)

            // Load dashboard data from API
            const fetchOptions = { credentials: "include" as RequestCredentials }
            const [statsRes, activityRes, progressRes, eventsRes, achievementsRes, notificationsRes, newsRes, innovationsRes, groupsRes, meetingsRes] = await Promise.all([
                fetch('/api/dashboard/stats', fetchOptions),
                fetch('/api/dashboard/recent-activity', fetchOptions),
                fetch('/api/dashboard/learning-progress', fetchOptions),
                fetch('/api/dashboard/upcoming-events', fetchOptions),
                fetch('/api/dashboard/achievements', fetchOptions),
                fetch('/api/dashboard/notifications', fetchOptions),
                fetch('/api/news?limit=5&published=true&sort=newest', fetchOptions),
                fetch('/api/innovation/projects?page=1&limit=5', fetchOptions),
                fetch('/api/study-groups?page=1&limit=5', fetchOptions),
                fetch('/api/meetings/public', fetchOptions)
            ])

            const stats = statsRes.ok ? await statsRes.json() : { activeLearners: 0, learningResources: 0, forumDiscussions: 0, systemUptime: 0 }
            const recentActivity = activityRes.ok ? await activityRes.json() : []
            const learningProgress = progressRes.ok ? await progressRes.json() : []
            const upcomingEvents = eventsRes.ok ? await eventsRes.json() : []
            const achievements = achievementsRes.ok ? await achievementsRes.json() : []
            const notifications = notificationsRes.ok ? await notificationsRes.json() : []

            setDashboardData({
                stats,
                recentActivity,
                learningProgress,
                upcomingEvents,
                achievements,
                notifications
            })

            // News
            if (newsRes.ok) {
                const n = await newsRes.json()
                setNews(Array.isArray(n.news) ? n.news : Array.isArray(n) ? n : [])
            } else {
                setNews([])
            }
            // Innovation projects (public subset)
            if (innovationsRes.ok) {
                const p = await innovationsRes.json()
                setInnovations(p.projects || [])
            } else {
                setInnovations([])
            }
            // Study groups
            if (groupsRes.ok) {
                const g = await groupsRes.json()
                setStudyGroups(g.studyGroups || [])
            } else {
                setStudyGroups([])
            }
            // Public meetings
            if (meetingsRes.ok) {
                const m = await meetingsRes.json()
                setPublicMeetings(m.meetings || m)
            } else {
                setPublicMeetings([])
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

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

    if (!user) {
        return null // Will redirect to login
    }

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <Sidebar
                user={user}
                unreadNotifications={dashboardData.notifications.filter((n: any) => !n.isRead).length}
                isCollapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                onLogout={logout}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header (hero-style) */}
                <div className="ui-gradient-primary text-white">
                    <div className="px-6">
                        <div className="flex h-20 items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 shadow-sm border">
                                    <img src="/zimbabwe-coat-of-arms.jpg" alt="Zimbabwe Coat of Arms" className="h-8 w-8 object-contain" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold">Zimbabwe ICT Portal</h1>
                                    <p className="text-xs text-white/80">Digital Learning & Innovation Hub</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Badge variant="secondary" className="bg-white/15 text-white border-white/20">
                                    <CheckCircle className="mr-1 h-3 w-3" />
                                    System Online
                                </Badge>
                                <NotificationBell userId={user.id} />
                                <Button variant="primaryOutline" size="sm" onClick={() => router.push("/profile/student")}> <User className="mr-2 h-4 w-4" /> Profile</Button>
                                <Button variant="primaryOutline" size="sm" onClick={logout}> <LogOut className="mr-2 h-4 w-4" /> Logout</Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <main className="flex-1 p-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Welcome Hero CTA */}
                        <Hero
                            title={<>We Solve IT Problems With Technology</>}
                            subtitle="Access courses, collaborate in forums, and leverage AI for faster learning."
                            ctas={[
                                { label: "Browse Courses", href: "/courses", variant: "gradient" },
                                { label: "Learning Resources", href: "/resources", variant: "primaryOutline" },
                            ]}
                            className="rounded-xl overflow-hidden relative"
                        >
                            {/* Background Image */}
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90">
                                <img
                                    src="/digital-transformation-zimbabwe.jpg"
                                    alt="Digital Transformation in Zimbabwe"
                                    className="w-full h-full object-cover opacity-20"
                                />
                            </div>
                            <div className="relative z-10">
                                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
                                    We Solve IT Problems With Technology
                                </h1>
                                <p className="text-lg md:text-xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
                                    Access courses, collaborate in forums, and leverage AI for faster learning.
                                </p>
                                <div className="flex flex-wrap justify-center gap-4">
                                    <Button variant="gradient" size="lg" asChild>
                                        <a href="/resources">Browse Courses</a>
                                    </Button>
                                    <Button variant="primaryOutline" size="lg" asChild>
                                        <a href="/ai-assistant">Ask AI Assistant</a>
                                    </Button>
                                </div>
                            </div>
                        </Hero>

                        {/* Tabs Navigation */}
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                            <TabsList className="grid w-full grid-cols-5">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="progress">Learning Progress</TabsTrigger>
                                <TabsTrigger value="news">News & Updates</TabsTrigger>
                                <TabsTrigger value="notifications">Notifications</TabsTrigger>
                                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="space-y-6">
                                {/* Key Metrics */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Active Learners</CardTitle>
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{dashboardData.stats.activeLearners}</div>
                                            <p className="text-xs text-muted-foreground">Currently active on platform</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Learning Resources</CardTitle>
                                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{dashboardData.stats.learningResources}</div>
                                            <p className="text-xs text-muted-foreground">Courses & materials</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Forum Discussions</CardTitle>
                                            <MessageSquare className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{dashboardData.stats.forumDiscussions}</div>
                                            <p className="text-xs text-muted-foreground">Total active discussions</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
                                            <Wifi className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{dashboardData.stats.systemUptime}%</div>
                                            <p className="text-xs text-muted-foreground">Last 30 days</p>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Learning Recommendations */}
                                <div className="mb-8">
                                    <ResourceRecommendations
                                        limit={4}
                                        showTabs={false}
                                        showFilters={false}
                                        className="mb-6"
                                    />
                                </div>

                                {/* Quick Actions */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Activity className="h-5 w-5 text-primary" />
                                                Recent Learning Activity
                                            </CardTitle>
                                            <CardDescription>Latest course completions and learning milestones</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {loading ? (
                                                <div className="space-y-3">
                                                    <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                                                    <div className="h-4 bg-gray-300 rounded w-3/4 animate-pulse"></div>
                                                    <div className="h-4 bg-gray-300 rounded w-1/2 animate-pulse"></div>
                                                </div>
                                            ) : dashboardData.recentActivity.length > 0 ? (
                                                dashboardData.recentActivity.slice(0, 3).map((activity: any, index: number) => (
                                                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <Activity className="h-4 w-4 text-primary" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium">{activity.title}</p>
                                                            <p className="text-xs text-muted-foreground">{activity.time}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-center py-4">
                                                    <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                                    <p className="text-sm text-muted-foreground">No recent activity yet</p>
                                                    <p className="text-xs text-muted-foreground">Start learning to see your progress here!</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Zap className="h-5 w-5 text-primary" />
                                                Quick Actions
                                            </CardTitle>
                                            <CardDescription>Access key portal features</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/resources")}
                                            >
                                                <BookOpen className="mr-2 h-4 w-4" />
                                                Browse Courses
                                            </Button>
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/forum")}
                                            >
                                                <MessageSquare className="mr-2 h-4 w-4" />
                                                Join Discussion
                                            </Button>
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/study-groups")}
                                            >
                                                <Users className="mr-2 h-4 w-4" />
                                                Study Groups
                                            </Button>
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/meetings")}
                                            >
                                                <Network className="mr-2 h-4 w-4" />
                                                Join Meetings
                                            </Button>
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/ai-assistant")}
                                            >
                                                <Robot className="mr-2 h-4 w-4" />
                                                Ask AI Assistant
                                            </Button>
                                            <Button
                                                className="w-full justify-start bg-transparent"
                                                variant="outline"
                                                onClick={() => router.push("/news")}
                                            >
                                                <Newspaper className="mr-2 h-4 w-4" />
                                                Latest News
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Discover: News, Innovations, Study Groups, Meetings */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Latest News</CardTitle>
                                            <CardDescription>Recent updates from ICT Portal</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {Array.isArray(news) && news.length > 0 ? (
                                                news.slice(0, 5).map((item: any) => (
                                                    <div key={item.id} className="flex items-start justify-between">
                                                        <div className="pr-4">
                                                            <div className="text-sm font-medium line-clamp-1">{item.title}</div>
                                                            <div className="text-xs text-muted-foreground line-clamp-2">{item.excerpt || ''}</div>
                                                        </div>
                                                        <Button size="sm" variant="outline" onClick={() => router.push(`/news/${item.slug || item.id}`)}>View</Button>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground">No news yet.</div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Innovation Lab</CardTitle>
                                            <CardDescription>Explore recent innovation projects</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {Array.isArray(innovations) && innovations.length > 0 ? (
                                                innovations.slice(0, 5).map((p: any) => (
                                                    <div key={p.id} className="flex items-center justify-between">
                                                        <div className="text-sm font-medium line-clamp-1">{p.title}</div>
                                                        <Button size="sm" variant="outline" onClick={() => router.push(`/innovation`)}>View</Button>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground">No projects yet.</div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Study Groups</CardTitle>
                                            <CardDescription>Join peers and learn together</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {Array.isArray(studyGroups) && studyGroups.length > 0 ? (
                                                studyGroups.slice(0, 5).map((g: any) => (
                                                    <div key={g.id} className="flex items-center justify-between">
                                                        <div className="text-sm font-medium line-clamp-1">{g.name}</div>
                                                        <Button size="sm" variant="outline" onClick={() => router.push(`/study-groups/${g.id}`)}>Open</Button>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground">No groups yet.</div>
                                            )}
                                            <div className="pt-2">
                                                <Button variant="gradient" size="sm" onClick={() => router.push('/study-groups')}>Explore Groups</Button>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Upcoming Meetings</CardTitle>
                                            <CardDescription>Join scheduled webinars and sessions</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {Array.isArray(publicMeetings) && publicMeetings.length > 0 ? (
                                                publicMeetings.slice(0, 5).map((m: any) => (
                                                    <div key={m.id} className="flex items-center justify-between">
                                                        <div className="text-sm font-medium line-clamp-1">{m.topic || m.title}</div>
                                                        {m.joinUrl ? (
                                                            <a href={m.joinUrl} target="_blank" rel="noreferrer">
                                                                <Button size="sm">Join</Button>
                                                            </a>
                                                        ) : (
                                                            <Button size="sm" variant="outline" onClick={() => router.push('/meetings')}>View</Button>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground">No meetings listed.</div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            <TabsContent value="progress">
                                <ProgressTracker />
                            </TabsContent>

                            <TabsContent value="news">
                                <NewsFeed limit={8} showFilters={true} showSearch={true} />
                            </TabsContent>

                            <TabsContent value="notifications">
                                <NotificationCenter />
                            </TabsContent>

                            <TabsContent value="analytics" className="space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <TrendingUp className="h-5 w-5" />
                                                Learning Trends
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {dashboardData.learningProgress.length > 0 ? (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm">Total Enrolled Courses</span>
                                                            <span className="text-sm font-medium">{dashboardData.learningProgress.length}</span>
                                                        </div>
                                                        <Progress value={Math.min((dashboardData.learningProgress.length / 10) * 100, 100)} className="h-2" />

                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm">Average Progress</span>
                                                            <span className="text-sm font-medium">
                                                                {Math.round(dashboardData.learningProgress.reduce((acc: number, p: any) => acc + (p.percentage || 0), 0) / dashboardData.learningProgress.length)}%
                                                            </span>
                                                        </div>
                                                        <Progress value={Math.round(dashboardData.learningProgress.reduce((acc: number, p: any) => acc + (p.percentage || 0), 0) / dashboardData.learningProgress.length)} className="h-2" />

                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm">Completed Courses</span>
                                                            <span className="text-sm font-medium">
                                                                {dashboardData.learningProgress.filter((p: any) => p.percentage === 100).length}
                                                            </span>
                                                        </div>
                                                        <Progress value={(dashboardData.learningProgress.filter((p: any) => p.percentage === 100).length / dashboardData.learningProgress.length) * 100} className="h-2" />
                                                    </>
                                                ) : (
                                                    <div className="text-center py-4 text-muted-foreground text-sm">
                                                        No learning activity yet. Start a course to track your progress!
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Award className="h-5 w-5" />
                                                Recent Achievements
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3">
                                                {dashboardData.achievements && Array.isArray(dashboardData.achievements) && dashboardData.achievements.length > 0 ? (
                                                    dashboardData.achievements.slice(0, 3).map((achievement: any, index: number) => (
                                                        <div key={index} className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                                                                <Award className="h-4 w-4 text-yellow-600" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium">{achievement.name}</p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {new Date(achievement.earnedAt).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-center py-4 text-muted-foreground text-sm">
                                                        No achievements yet. Keep learning to unlock achievements!
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </main>
            </div>

            <ChatWidget />
        </div>
    )
}

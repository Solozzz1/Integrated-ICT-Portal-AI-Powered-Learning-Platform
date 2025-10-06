"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { RoleGuard } from "@/components/auth/role-guard"
import Sidebar from "@/components/navigation/sidebar"
import { NotificationBell } from "@/components/notifications/notification-bell"
import NewsFeed from "@/components/news/news-feed"
import ResourceRecommendations from "@/components/learning/resource-recommendations"
import { ChatWidget } from "@/components/ai/chat-widget"
import {
    Activity,
    BookOpen,
    Users,
    TrendingUp,
    Plus,
    FileText,
    Video,
    Calendar,
    MessageSquare,
    Award,
    Target,
    Clock,
    CheckCircle,
    AlertTriangle,
    BarChart3,
    GraduationCap,
    Lightbulb,
    Globe
} from "lucide-react"
import Hero from "@/components/hero"

interface EducatorStats {
    totalStudents: number
    activeCourses: number
    resourcesUploaded: number
    upcomingSessions: number
    studentEngagement: number
    averageCompletion: number
}

interface RecentActivity {
    id: string
    type: "course_created" | "resource_uploaded" | "student_enrolled" | "session_scheduled"
    title: string
    description: string
    timestamp: string
    status: "completed" | "pending" | "in_progress"
}

interface UpcomingSession {
    id: string
    title: string
    date: string
    time: string
    students: number
    type: "webinar" | "live_session" | "workshop"
}

export default function EducatorDashboard() {
    const { user, isLoading, logout } = useAuth()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [activeTab, setActiveTab] = useState("overview")
    const [stats, setStats] = useState<EducatorStats>({
        totalStudents: 0,
        activeCourses: 0,
        resourcesUploaded: 0,
        upcomingSessions: 0,
        studentEngagement: 0,
        averageCompletion: 0
    })
    const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
    const [upcomingSessions, setUpcomingSessions] = useState<UpcomingSession[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && user && user.role === "educator") {
            loadEducatorData()
        }
    }, [mounted, user])

    const loadEducatorData = async () => {
        try {
            setLoading(true)

            // Load educator-specific data from API
            const fetchOptions = { credentials: "include" as RequestCredentials }
            const [statsRes, activityRes, sessionsRes] = await Promise.all([
                fetch('/api/dashboard/educator-stats', fetchOptions),
                fetch('/api/dashboard/educator-activity', fetchOptions),
                fetch('/api/dashboard/upcoming-sessions', fetchOptions)
            ])

            const statsData = statsRes.ok ? await statsRes.json() : {
                totalStudents: 0,
                activeCourses: 0,
                resourcesUploaded: 0,
                upcomingSessions: 0,
                studentEngagement: 0,
                averageCompletion: 0
            }

            const activityData = activityRes.ok ? await activityRes.json() : []

            const sessionsData = sessionsRes.ok ? await sessionsRes.json() : []

            setStats(statsData)
            setRecentActivity(activityData)
            setUpcomingSessions(sessionsData)
        } catch (error) {
            console.error('Error loading educator data:', error)
        } finally {
            setLoading(false)
        }
    }

    if (!mounted || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Educator Dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <RoleGuard allowedRoles={["educator"]}>
            <div className="min-h-screen bg-background flex">
                {/* Sidebar */}
                <Sidebar
                    user={user}
                    unreadNotifications={0}
                    isCollapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                    onLogout={logout}
                />

                {/* Main Content */}
                <div className="flex-1 flex flex-col">
                    <Hero
                        title={<>Educator Dashboard</>}
                        subtitle="Manage courses, track student progress, and create engaging learning experiences."
                        ctas={[{ label: "Create Course", href: "/educator/courses/create", variant: "gradient" }]}
                    />

                    {/* Main Content Area */}
                    <main className="flex-1 p-6">
                        <div className="max-w-7xl mx-auto">
                            {/* Welcome Section */}
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold mb-2">Welcome, {user?.name}</h2>
                                <p className="text-muted-foreground">
                                    Manage your courses, track student progress, and create engaging learning experiences
                                </p>
                            </div>

                            {/* Tabs Navigation */}
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                                <TabsList className="grid w-full grid-cols-5">
                                    <TabsTrigger value="overview">Overview</TabsTrigger>
                                    <TabsTrigger value="courses">My Courses</TabsTrigger>
                                    <TabsTrigger value="students">Students</TabsTrigger>
                                    <TabsTrigger value="news">News & Updates</TabsTrigger>
                                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                                </TabsList>

                                <TabsContent value="overview" className="space-y-6">
                                    {/* Key Metrics */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                        <Card className="ui-shadow-elevated">
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                                                <Users className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{stats.totalStudents}</div>
                                                <p className="text-xs text-muted-foreground">+8% from last month</p>
                                            </CardContent>
                                        </Card>

                                        <Card className="ui-shadow-elevated">
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
                                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{stats.activeCourses}</div>
                                                <p className="text-xs text-muted-foreground">Currently teaching</p>
                                            </CardContent>
                                        </Card>

                                        <Card className="ui-shadow-elevated">
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Resources Uploaded</CardTitle>
                                                <FileText className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{stats.resourcesUploaded}</div>
                                                <p className="text-xs text-muted-foreground">Learning materials</p>
                                            </CardContent>
                                        </Card>

                                        <Card className="ui-shadow-elevated">
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Upcoming Sessions</CardTitle>
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{stats.upcomingSessions}</div>
                                                <p className="text-xs text-muted-foreground">This week</p>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Quick Actions & Recent Activity */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Lightbulb className="h-5 w-5 text-primary" />
                                                    Quick Actions
                                                </CardTitle>
                                                <CardDescription>Common educator tasks</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-2">
                                                <Button
                                                    className="w-full justify-start bg-transparent"
                                                    variant="outline"
                                                    onClick={() => router.push("/educator/courses/create")}
                                                >
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Create New Course
                                                </Button>
                                                <Button
                                                    className="w-full justify-start bg-transparent"
                                                    variant="outline"
                                                    onClick={() => router.push("/educator/resources/upload")}
                                                >
                                                    <FileText className="mr-2 h-4 w-4" />
                                                    Upload Resource
                                                </Button>
                                                <Button
                                                    className="w-full justify-start bg-transparent"
                                                    variant="outline"
                                                    onClick={() => router.push("/educator/sessions")}
                                                >
                                                    <Video className="mr-2 h-4 w-4" />
                                                    Schedule Live Session
                                                </Button>
                                                <Button
                                                    className="w-full justify-start bg-transparent"
                                                    variant="outline"
                                                    onClick={() => router.push("/educator/students")}
                                                >
                                                    <Users className="mr-2 h-4 w-4" />
                                                    View Students
                                                </Button>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Activity className="h-5 w-5 text-primary" />
                                                    Recent Activity
                                                </CardTitle>
                                                <CardDescription>Your latest teaching activities</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                {loading ? (
                                                    <div className="space-y-3">
                                                        <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                                                        <div className="h-4 bg-gray-300 rounded w-3/4 animate-pulse"></div>
                                                        <div className="h-4 bg-gray-300 rounded w-1/2 animate-pulse"></div>
                                                    </div>
                                                ) : recentActivity.length > 0 ? (
                                                    recentActivity.slice(0, 3).map((activity) => (
                                                        <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                                {activity.type === "course_created" && <BookOpen className="h-4 w-4 text-primary" />}
                                                                {activity.type === "resource_uploaded" && <FileText className="h-4 w-4 text-primary" />}
                                                                {activity.type === "student_enrolled" && <Users className="h-4 w-4 text-primary" />}
                                                                {activity.type === "session_scheduled" && <Calendar className="h-4 w-4 text-primary" />}
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm font-medium">{activity.title}</p>
                                                                <p className="text-xs text-muted-foreground">{activity.description}</p>
                                                                <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                                                            </div>
                                                            <Badge variant={activity.status === "completed" ? "default" : "secondary"}>
                                                                {activity.status}
                                                            </Badge>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-center py-4">
                                                        <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                                        <p className="text-sm text-muted-foreground">No recent activity</p>
                                                        <p className="text-xs text-muted-foreground">Start teaching to see your activities here!</p>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Performance Metrics */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <TrendingUp className="h-5 w-5" />
                                                    Student Engagement
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Overall Engagement</span>
                                                        <span className="text-sm font-medium">{stats.studentEngagement}%</span>
                                                    </div>
                                                    <Progress value={stats.studentEngagement} className="h-2" />

                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Course Completion</span>
                                                        <span className="text-sm font-medium">{stats.averageCompletion}%</span>
                                                    </div>
                                                    <Progress value={stats.averageCompletion} className="h-2" />
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Calendar className="h-5 w-5" />
                                                    Upcoming Sessions
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-3">
                                                    {upcomingSessions.slice(0, 3).map((session) => (
                                                        <div key={session.id} className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                                <Video className="h-4 w-4 text-blue-600" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm font-medium">{session.title}</p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {session.date} at {session.time} • {session.students} students
                                                                </p>
                                                            </div>
                                                            <Badge variant="outline">
                                                                {session.type}
                                                            </Badge>
                                                        </div>
                                                    ))}
                                                    {upcomingSessions.length === 0 && (
                                                        <div className="text-center py-4">
                                                            <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                                            <p className="text-sm text-muted-foreground">No upcoming sessions</p>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="mt-2"
                                                                onClick={() => router.push("/educator/sessions/schedule")}
                                                            >
                                                                Schedule Session
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </TabsContent>

                                <TabsContent value="courses">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>My Courses</CardTitle>
                                            <CardDescription>Manage your teaching courses and materials</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-center py-8">
                                                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">Course Management</h3>
                                                <p className="text-muted-foreground mb-4">
                                                    Create and manage your courses, track student progress, and organize learning materials.
                                                </p>
                                                <Button onClick={() => router.push("/educator/courses/create")}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Create Your First Course
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                <TabsContent value="students">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Student Management</CardTitle>
                                            <CardDescription>View and manage your students' progress</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-center py-8">
                                                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">Student Overview</h3>
                                                <p className="text-muted-foreground mb-4">
                                                    Track student progress, engagement, and performance across your courses.
                                                </p>
                                                <Button onClick={() => router.push("/educator/students")}>
                                                    <Users className="mr-2 h-4 w-4" />
                                                    View All Students
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                <TabsContent value="resources">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Resource Management</CardTitle>
                                            <CardDescription>Upload and organize your teaching materials</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-center py-8">
                                                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">Learning Resources</h3>
                                                <p className="text-muted-foreground mb-4">
                                                    Upload PDFs, videos, and other materials to support your teaching.
                                                </p>
                                                <Button onClick={() => router.push("/educator/resources/upload")}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Upload Resource
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                <TabsContent value="news">
                                    <NewsFeed limit={6} showFilters={true} showSearch={true} />
                                </TabsContent>

                                <TabsContent value="analytics" className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <TrendingUp className="h-5 w-5" />
                                                    Student Engagement
                                                </CardTitle>
                                                <CardDescription>Track student participation and progress</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Average Session Time</span>
                                                        <span className="text-sm font-medium">45 minutes</span>
                                                    </div>
                                                    <Progress value={75} className="h-2" />

                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Course Completion Rate</span>
                                                        <span className="text-sm font-medium">87%</span>
                                                    </div>
                                                    <Progress value={87} className="h-2" />

                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Student Satisfaction</span>
                                                        <span className="text-sm font-medium">4.8/5</span>
                                                    </div>
                                                    <Progress value={96} className="h-2" />
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <BarChart3 className="h-5 w-5" />
                                                    Course Performance
                                                </CardTitle>
                                                <CardDescription>Analyze your course effectiveness</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Total Enrollments</span>
                                                        <span className="text-sm font-medium">1,247</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Active Students</span>
                                                        <span className="text-sm font-medium">892</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Completion Rate</span>
                                                        <span className="text-sm font-medium">87%</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm">Average Rating</span>
                                                        <span className="text-sm font-medium">4.8/5</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Activity className="h-5 w-5" />
                                                Recent Activity
                                            </CardTitle>
                                            <CardDescription>Latest student interactions and course updates</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {[
                                                    { title: "New student enrolled in Python Fundamentals", time: "2 hours ago", type: "enrollment" },
                                                    { title: "Course 'Web Development' updated with new content", time: "1 day ago", type: "update" },
                                                    { title: "Student completed 'Data Science Basics' course", time: "2 days ago", type: "completion" },
                                                    { title: "New discussion started in 'Mobile Development' forum", time: "3 days ago", type: "discussion" }
                                                ].map((activity, index) => (
                                                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <Activity className="h-4 w-4 text-primary" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium">{activity.title}</p>
                                                            <p className="text-xs text-muted-foreground">{activity.time}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </main>
                </div>
            </div>

            <ChatWidget />
        </RoleGuard>
    )
}

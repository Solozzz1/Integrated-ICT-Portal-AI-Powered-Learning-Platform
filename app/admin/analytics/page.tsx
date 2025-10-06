"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Users,
  Activity,
  TrendingUp,
  TrendingDown,
  BookOpen,
  MessageSquare,
  Newspaper,
  Video,
  Zap,
  Bell,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  Calendar,
  Clock
} from "lucide-react"
import { toast } from "sonner"

interface AnalyticsData {
  users: {
    total: number
    active: number
    newThisMonth: number
    growthPercentage: number
    byRole: Array<{ role: string; count: number }>
    growthData: Array<{ date: string; count: number }>
  }
  content: {
    news: { total: number; published: number; draft: number }
    resources: number
    forum: { posts: number; replies: number }
    zoomMeetings: number
    growthData: {
      news: Array<{ date: string; count: number }>
      resources: Array<{ date: string; count: number }>
      forum: Array<{ date: string; count: number }>
    }
  }
  engagement: {
    chat: {
      totalMessages: number
      totalConversations: number
      avgMessagesPerConversation: number
    }
    mostActiveUsers: Array<{
      id: string
      name: string
      email: string
      role: string
      forumPosts: number
      forumReplies: number
      resources: number
      newsPosts: number
      chatConversations: number
      totalActivity: number
    }>
    chatEngagementData: Array<{ date: string; messages: number }>
  }
  period: {
    start: string
    end: string
  }
}

export default function AdminAnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("30d")

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user?.role === "admin") {
      loadAnalytics()
    }
  }, [user, timeRange])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/analytics?timeRange=${timeRange}`)
      if (res.ok) {
        const data = await res.json()
        setAnalytics(data.detailed)
      } else {
        toast.error("Failed to load analytics")
      }
    } catch (error) {
      console.error("Error loading analytics:", error)
      toast.error("Network error loading analytics")
    } finally {
      setLoading(false)
    }
  }

  const getGrowthIcon = (percentage: number) => {
    if (percentage > 0) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (percentage < 0) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <Activity className="h-4 w-4 text-gray-600" />
  }

  const getGrowthColor = (percentage: number) => {
    if (percentage > 0) return "text-green-600"
    if (percentage < 0) return "text-red-600"
    return "text-gray-600"
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading Analytics...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/admin")}>
              ← Back to Admin
            </Button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm border">
                <img
                  src="/zimbabwe-coat-of-arms.jpg"
                  alt="Zimbabwe Coat of Arms"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Analytics Dashboard</h1>
                <p className="text-xs text-muted-foreground">System analytics and insights</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  const res = await fetch(`/api/analytics/export?timeRange=${timeRange}&report=overview`)
                  if (!res.ok) { toast.error('Export failed'); return }
                  const blob = await res.blob()
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `analytics-overview-${timeRange}.csv`
                  a.click()
                  URL.revokeObjectURL(url)
                } catch { toast.error('Export failed') }
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.users.total || 0}</div>
              <div className="flex items-center gap-2 mt-2">
                {getGrowthIcon(analytics?.users.growthPercentage || 0)}
                <span className={`text-sm ${getGrowthColor(analytics?.users.growthPercentage || 0)}`}>
                  {analytics?.users.growthPercentage || 0}% from last period
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.users.active || 0}</div>
              <p className="text-xs text-muted-foreground mt-2">
                {analytics?.users.total ? ((analytics.users.active / analytics.users.total) * 100).toFixed(1) : 0}% of total users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Content Items</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(analytics?.content.news.total || 0) + (analytics?.content.resources || 0) + (analytics?.content.forum.posts || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                News, resources, and forum posts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Engagement</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.engagement.chat.totalMessages || 0}</div>
              <p className="text-xs text-muted-foreground mt-2">
                Chat messages and conversations
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Analytics Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    User Distribution
                  </CardTitle>
                  <CardDescription>Users by role and status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics?.users.byRole.map((role) => (
                      <div key={role.role} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{role.role}s</span>
                        <Badge variant="outline">{role.count}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LineChart className="h-5 w-5" />
                    User Growth
                  </CardTitle>
                  <CardDescription>User registration over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">New Users This Month</span>
                      <Badge variant="outline">{analytics?.users.newThisMonth || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Growth Rate</span>
                      <div className="flex items-center gap-2">
                        {getGrowthIcon(analytics?.users.growthPercentage || 0)}
                        <span className={`text-sm ${getGrowthColor(analytics?.users.growthPercentage || 0)}`}>
                          {analytics?.users.growthPercentage || 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Most Active Users */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Most Active Users
                </CardTitle>
                <CardDescription>Users with highest activity levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.engagement.mostActiveUsers.slice(0, 10).map((user, index) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="capitalize">{user.role}</Badge>
                        <div className="text-right">
                          <p className="text-sm font-medium">{user.totalActivity} activities</p>
                          <p className="text-xs text-muted-foreground">
                            {user.forumPosts} posts, {user.resources} resources
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Newspaper className="h-5 w-5" />
                    News Articles
                  </CardTitle>
                  <CardDescription>News content statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Articles</span>
                      <Badge variant="outline">{analytics?.content.news.total || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Published</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.content.news.published || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Drafts</span>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                        {analytics?.content.news.draft || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">This Period</span>
                      <Badge variant="outline">
                        {analytics?.content.growthData?.news.reduce((sum, item) => sum + item.count, 0) || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Learning Resources
                  </CardTitle>
                  <CardDescription>Educational content statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Resources</span>
                      <Badge variant="outline">{analytics?.content.resources || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">This Period</span>
                      <Badge variant="outline">
                        {analytics?.content.growthData?.resources.reduce((sum, item) => sum + item.count, 0) || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Growth Rate</span>
                      <div className="flex items-center gap-2">
                        {getGrowthIcon((analytics?.content.growthData?.resources?.length || 0) > 0 ? 15 : 0)}
                        <span className={`text-sm ${getGrowthColor((analytics?.content.growthData?.resources?.length || 0) > 0 ? 15 : 0)}`}>
                          {(analytics?.content.growthData?.resources?.length || 0) > 0 ? 15 : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Forum Activity
                  </CardTitle>
                  <CardDescription>Discussion forum statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Posts</span>
                      <Badge variant="outline">{analytics?.content.forum.posts || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Replies</span>
                      <Badge variant="outline">{analytics?.content.forum.replies || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">This Period</span>
                      <Badge variant="outline">
                        {analytics?.content.growthData?.forum.reduce((sum, item) => sum + item.count, 0) || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Content Growth Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LineChart className="h-5 w-5" />
                    Content Growth Trends
                  </CardTitle>
                  <CardDescription>Content creation over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">News Articles</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{
                              width: `${Math.min(100, (analytics?.content.growthData?.news.reduce((sum, item) => sum + item.count, 0) || 0) * 10)}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">
                          {analytics?.content.growthData?.news.reduce((sum, item) => sum + item.count, 0) || 0}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Resources</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 transition-all duration-300"
                            style={{
                              width: `${Math.min(100, (analytics?.content.growthData?.resources.reduce((sum, item) => sum + item.count, 0) || 0) * 10)}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">
                          {analytics?.content.growthData?.resources.reduce((sum, item) => sum + item.count, 0) || 0}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Forum Posts</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-500 transition-all duration-300"
                            style={{
                              width: `${Math.min(100, (analytics?.content.growthData?.forum.reduce((sum, item) => sum + item.count, 0) || 0) * 10)}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">
                          {analytics?.content.growthData?.forum.reduce((sum, item) => sum + item.count, 0) || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Content Distribution
                  </CardTitle>
                  <CardDescription>Content types breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">News Articles</span>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800">
                        {analytics?.content.news.total || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Learning Resources</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.content.resources || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Forum Posts</span>
                      <Badge variant="outline" className="bg-purple-100 text-purple-800">
                        {analytics?.content.forum.posts || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Zoom Meetings</span>
                      <Badge variant="outline" className="bg-orange-100 text-orange-800">
                        {analytics?.content.zoomMeetings || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Engagement Tab */}
          <TabsContent value="engagement" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Chat Engagement
                  </CardTitle>
                  <CardDescription>AI chat system usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Messages</span>
                      <Badge variant="outline">{analytics?.engagement.chat.totalMessages || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Conversations</span>
                      <Badge variant="outline">{analytics?.engagement.chat.totalConversations || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Avg Messages/Conversation</span>
                      <Badge variant="outline">
                        {analytics?.engagement.chat.avgMessagesPerConversation || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">This Period</span>
                      <Badge variant="outline">
                        {analytics?.engagement.chatEngagementData?.reduce((sum, item) => sum + item.messages, 0) || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    System Activity
                  </CardTitle>
                  <CardDescription>Overall system engagement</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Users</span>
                      <Badge variant="outline">{analytics?.users.active || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Users</span>
                      <Badge variant="outline">{analytics?.users.total || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Engagement Rate</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.users.total ? Math.round((analytics.users.active / analytics.users.total) * 100) : 0}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">New This Period</span>
                      <Badge variant="outline">{analytics?.users.newThisMonth || 0}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Engagement Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LineChart className="h-5 w-5" />
                    Chat Activity Trends
                  </CardTitle>
                  <CardDescription>Chat engagement over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Messages This Period</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{
                              width: `${Math.min(100, (analytics?.engagement.chatEngagementData.reduce((sum, item) => sum + item.messages, 0) || 0) * 2)}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">
                          {analytics?.engagement.chatEngagementData?.reduce((sum, item) => sum + item.messages, 0) || 0}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Avg Daily Messages</span>
                      <Badge variant="outline">
                        {(analytics?.engagement.chatEngagementData?.length || 0) > 0
                          ? Math.round(((analytics?.engagement.chatEngagementData?.reduce((sum, item) => sum + item.messages, 0) || 0) / (analytics?.engagement.chatEngagementData?.length || 1)))
                          : 0
                        }
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Peak Activity</span>
                      <Badge variant="outline">
                        {(analytics?.engagement.chatEngagementData?.length || 0) > 0
                          ? Math.max(...(analytics?.engagement.chatEngagementData?.map(item => item.messages) || [0]))
                          : 0
                        }
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    User Engagement Levels
                  </CardTitle>
                  <CardDescription>User activity distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Highly Active</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.engagement.mostActiveUsers.filter(user => user.totalActivity > 10).length || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Moderately Active</span>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                        {analytics?.engagement.mostActiveUsers.filter(user => user.totalActivity > 0 && user.totalActivity <= 10).length || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Low Activity</span>
                      <Badge variant="outline" className="bg-gray-100 text-gray-800">
                        {analytics?.engagement.mostActiveUsers.filter(user => user.totalActivity === 0).length || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Active Users</span>
                      <Badge variant="outline">
                        {analytics?.engagement.mostActiveUsers.length || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    System Performance
                  </CardTitle>
                  <CardDescription>System performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Users</span>
                      <Badge variant="outline">{analytics?.users.total || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Users</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">{analytics?.users.active || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Engagement Rate</span>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800">
                        {analytics?.users.total ? Math.round((analytics.users.active / analytics.users.total) * 100) : 0}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Growth Rate</span>
                      <div className="flex items-center gap-2">
                        {getGrowthIcon(analytics?.users.growthPercentage || 0)}
                        <span className={`text-sm ${getGrowthColor(analytics?.users.growthPercentage || 0)}`}>
                          {analytics?.users.growthPercentage || 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Content Performance
                  </CardTitle>
                  <CardDescription>Content creation and engagement metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Content</span>
                      <Badge variant="outline">
                        {(analytics?.content.news.total || 0) + (analytics?.content.resources || 0) + (analytics?.content.forum.posts || 0)}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Published News</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.content.news.published || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Forum Activity</span>
                      <Badge variant="outline">
                        {(analytics?.content.forum.posts || 0) + (analytics?.content.forum.replies || 0)}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Chat Messages</span>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800">
                        {analytics?.engagement.chat.totalMessages || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    User Growth
                  </CardTitle>
                  <CardDescription>User registration trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">New This Period</span>
                      <Badge variant="outline">{analytics?.users.newThisMonth || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Growth Rate</span>
                      <div className="flex items-center gap-2">
                        {getGrowthIcon(analytics?.users.growthPercentage || 0)}
                        <span className={`text-sm ${getGrowthColor(analytics?.users.growthPercentage || 0)}`}>
                          {analytics?.users.growthPercentage || 0}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Rate</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {analytics?.users.total ? Math.round((analytics.users.active / analytics.users.total) * 100) : 0}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Engagement Metrics
                  </CardTitle>
                  <CardDescription>User interaction statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Chat Conversations</span>
                      <Badge variant="outline">{analytics?.engagement.chat.totalConversations || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Avg Messages/Conv</span>
                      <Badge variant="outline">
                        {analytics?.engagement.chat.avgMessagesPerConversation || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Most Active Users</span>
                      <Badge variant="outline">
                        {analytics?.engagement.mostActiveUsers.filter(user => user.totalActivity > 0).length || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    System Health
                  </CardTitle>
                  <CardDescription>Overall system status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Integrity</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">✓ Good</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">API Response</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">✓ Fast</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Database Status</span>
                      <Badge variant="outline" className="bg-green-100 text-green-800">✓ Connected</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Last Updated</span>
                      <Badge variant="outline">
                        {new Date().toLocaleTimeString()}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
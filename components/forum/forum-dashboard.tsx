"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    MessageSquare,
    Users,
    ThumbsUp,
    TrendingUp,
    Calendar,
    Award,
    Eye,
    Reply
} from "lucide-react"

interface ForumStats {
    totalPosts: number
    totalReplies: number
    totalLikes: number
    recentActivity: number
    categoryStats: Array<{
        category: string
        count: number
    }>
    topPosts: Array<{
        id: string
        title: string
        likes: number
        views: number
        author: {
            id: string
            name: string
            role: string
        }
    }>
    topUsers: Array<{
        id: string
        name: string
        role: string
        postsCount: number
        repliesCount: number
    }>
}

export function ForumDashboard() {
    const [stats, setStats] = useState<ForumStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadStats()
    }, [])

    const loadStats = async () => {
        try {
            const res = await fetch("/api/forum/stats")
            if (res.ok) {
                const data = await res.json()
                setStats(data)
            }
        } catch (error) {
            console.error("Error loading forum stats:", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!stats) {
        return (
            <div className="text-center py-8">
                <p className="text-muted-foreground">Failed to load forum statistics</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalPosts}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.recentActivity} new this week
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Replies</CardTitle>
                        <Reply className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalReplies}</div>
                        <p className="text-xs text-muted-foreground">
                            Community engagement
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
                        <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalLikes}</div>
                        <p className="text-xs text-muted-foreground">
                            Positive interactions
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Categories</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.categoryStats.length}</div>
                        <p className="text-xs text-muted-foreground">
                            Active discussion areas
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="categories" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="categories">Categories</TabsTrigger>
                    <TabsTrigger value="top-posts">Top Posts</TabsTrigger>
                    <TabsTrigger value="top-users">Top Users</TabsTrigger>
                </TabsList>

                <TabsContent value="categories" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Discussion Categories</CardTitle>
                            <CardDescription>
                                Posts distributed across different categories
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {stats.categoryStats.map((category) => (
                                    <div key={category.category} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="capitalize">
                                                {category.category.replace("-", " ")}
                                            </Badge>
                                        </div>
                                        <span className="text-sm font-medium">{category.count} posts</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="top-posts" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Most Popular Posts</CardTitle>
                            <CardDescription>
                                Posts with the highest engagement
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats.topPosts.map((post, index) => (
                                    <div key={post.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex-1">
                                            <h4 className="font-medium line-clamp-1">{post.title}</h4>
                                            <p className="text-sm text-muted-foreground">
                                                by {post.author.name} • {post.views} views
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <ThumbsUp className="h-4 w-4" />
                                                {post.likes}
                                            </div>
                                            <Badge variant="outline" className="capitalize">
                                                {post.author.role}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="top-users" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Most Active Users</CardTitle>
                            <CardDescription>
                                Community members with the highest participation
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats.topUsers.map((user, index) => (
                                    <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                                                <Users className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium">{user.name}</h4>
                                                <p className="text-sm text-muted-foreground capitalize">
                                                    {user.role}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <div className="text-center">
                                                <div className="font-medium">{user.postsCount}</div>
                                                <div className="text-xs">Posts</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="font-medium">{user.repliesCount}</div>
                                                <div className="text-xs">Replies</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}

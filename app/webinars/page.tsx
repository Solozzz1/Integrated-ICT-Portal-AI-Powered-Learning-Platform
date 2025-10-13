"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Video, User, ExternalLink, Search, Filter, Users, Settings, Home } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface Webinar {
    id: string
    topic: string
    description?: string
    startTime: string
    duration: number
    maxParticipants: number
    isRecurring: boolean
    recurrencePattern?: string
    status: string
    category: string
    tags: string[]
    joinUrl?: string
    startUrl?: string
    zoomMeetingId?: string
    host: {
        id: string
        name: string
        email: string
        role: string
    }
    participants: any[]
    participantCount: number
    createdAt: string
    updatedAt: string
}

export default function WebinarsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [webinars, setWebinars] = useState<Webinar[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] = useState("all")
    const [activeTab, setActiveTab] = useState("upcoming")

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        }
    }, [user, isLoading, router])

    useEffect(() => {
        if (user) {
            loadWebinars()
        }
    }, [user])

    const loadWebinars = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams()
            if (categoryFilter !== "all") params.append("category", categoryFilter)
            if (statusFilter !== "all") params.append("status", statusFilter)
            if (activeTab === "upcoming") params.append("upcoming", "true")

            const res = await fetch(`/api/webinars?${params.toString()}`)
            if (res.ok) {
                const data = await res.json()
                setWebinars(data.webinars || [])
            }
        } catch (error) {
            console.error("Error loading webinars:", error)
            toast.error("Failed to load webinars")
        } finally {
            setLoading(false)
        }
    }

    const handleJoinWebinar = async (webinarId: string) => {
        try {
            const res = await fetch(`/api/webinars/${webinarId}/join`, {
                method: "POST"
            })

            if (res.ok) {
                toast.success("Successfully registered for webinar!")
                loadWebinars() // Refresh to show updated participant count
            } else {
                const errorData = await res.json()
                toast.error(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error joining webinar:", error)
            toast.error("Network error. Please try again.")
        }
    }

    const handleLeaveWebinar = async (webinarId: string) => {
        try {
            const res = await fetch(`/api/webinars/${webinarId}/join`, {
                method: "DELETE"
            })

            if (res.ok) {
                toast.success("Successfully left webinar!")
                loadWebinars() // Refresh to show updated participant count
            } else {
                const errorData = await res.json()
                toast.error(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error leaving webinar:", error)
            toast.error("Network error. Please try again.")
        }
    }

    const filteredWebinars = webinars.filter(webinar => {
        const matchesSearch = webinar.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
            webinar.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            webinar.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
        return matchesSearch
    })

    const getStatusColor = (status: string) => {
        switch (status) {
            case "scheduled": return "bg-blue-100 text-blue-800"
            case "live": return "bg-green-100 text-green-800"
            case "ended": return "bg-gray-100 text-gray-800"
            case "cancelled": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getCategoryColor = (category: string) => {
        switch (category) {
            case "training": return "bg-purple-100 text-purple-800"
            case "workshop": return "bg-orange-100 text-orange-800"
            case "meeting": return "bg-blue-100 text-blue-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    if (isLoading || loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading webinars...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                                <img
                                    src="/zimbabwe-coat-of-arms.jpg"
                                    alt="Zimbabwe Coat of Arms"
                                    className="h-10 w-10 object-contain"
                                />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Webinars</h1>
                                <p className="text-sm text-muted-foreground">Join live sessions and interactive workshops</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push(user?.role === 'admin' ? '/admin' : user?.role === 'educator' ? '/educator' : '/dashboard')}
                                className="gap-2"
                            >
                                <Home className="h-4 w-4" />
                                Return Home
                            </Button>
                            {(user.role === "admin" || user.role === "educator") && (
                                <Button onClick={() => router.push("/admin/zoom")}>
                                    <Settings className="mr-2 h-4 w-4" />
                                    Manage Meetings
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                        <TabsTrigger value="live">Live Now</TabsTrigger>
                        <TabsTrigger value="all">All Webinars</TabsTrigger>
                    </TabsList>

                    <TabsContent value="upcoming" className="space-y-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search webinars..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    <SelectItem value="general">General</SelectItem>
                                    <SelectItem value="training">Training</SelectItem>
                                    <SelectItem value="workshop">Workshop</SelectItem>
                                    <SelectItem value="meeting">Meeting</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredWebinars.map((webinar) => (
                                <Card key={webinar.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <CardTitle className="text-lg line-clamp-2">{webinar.topic}</CardTitle>
                                            <div className="flex gap-1">
                                                <Badge className={getStatusColor(webinar.status)}>
                                                    {webinar.status}
                                                </Badge>
                                                <Badge variant="outline" className={getCategoryColor(webinar.category)}>
                                                    {webinar.category}
                                                </Badge>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {webinar.description && (
                                                <p className="text-sm text-muted-foreground line-clamp-2">
                                                    {webinar.description}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                <span>
                                                    {new Date(webinar.startTime).toLocaleDateString()}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Clock className="h-4 w-4" />
                                                <span>
                                                    {new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                <span>({webinar.duration} min)</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Users className="h-4 w-4" />
                                                <span>{webinar.participantCount} / {webinar.maxParticipants} participants</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <User className="h-4 w-4" />
                                                <span>{webinar.host.name}</span>
                                                <Badge variant="secondary" className="text-xs">
                                                    {webinar.host.role.toLowerCase()}
                                                </Badge>
                                            </div>

                                            {webinar.tags.length > 0 && (
                                                <div className="flex flex-wrap gap-1">
                                                    {webinar.tags.slice(0, 3).map((tag) => (
                                                        <Badge key={tag} variant="outline" className="text-xs">
                                                            #{tag}
                                                        </Badge>
                                                    ))}
                                                    {webinar.tags.length > 3 && (
                                                        <Badge variant="outline" className="text-xs">
                                                            +{webinar.tags.length - 3}
                                                        </Badge>
                                                    )}
                                                </div>
                                            )}

                                            <div className="pt-2 space-y-2">
                                                {webinar.joinUrl ? (
                                                    <Button asChild className="w-full">
                                                        <a href={webinar.joinUrl} target="_blank" rel="noreferrer">
                                                            <Video className="h-4 w-4 mr-2" />
                                                            Join Webinar
                                                            <ExternalLink className="h-3 w-3 ml-2" />
                                                        </a>
                                                    </Button>
                                                ) : (
                                                    <div className="flex items-center justify-center px-3 py-2 rounded-md border text-sm text-muted-foreground">
                                                        <Clock className="h-4 w-4 mr-2" />
                                                        Link coming soon
                                                    </div>
                                                )}

                                                {/* Join/Leave Button */}
                                                {webinar.status === "scheduled" && (
                                                    <Button
                                                        variant="outline"
                                                        className="w-full"
                                                        onClick={() => handleJoinWebinar(webinar.id)}
                                                    >
                                                        <Users className="h-4 w-4 mr-2" />
                                                        Register for Webinar
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {filteredWebinars.length === 0 && (
                            <div className="text-center py-12">
                                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">No upcoming webinars</h3>
                                <p className="text-muted-foreground">
                                    {searchTerm || categoryFilter !== "all"
                                        ? "Try adjusting your search criteria."
                                        : "No webinars are scheduled yet."}
                                </p>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="live" className="space-y-6">
                        <div className="text-center py-12">
                            <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium mb-2">No live webinars</h3>
                            <p className="text-muted-foreground">Check back later for live sessions.</p>
                        </div>
                    </TabsContent>

                    <TabsContent value="all" className="space-y-6">
                        <div className="text-center py-12">
                            <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium mb-2">All Webinars</h3>
                            <p className="text-muted-foreground">View all webinars including past and upcoming.</p>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}



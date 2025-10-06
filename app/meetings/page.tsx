"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Video, Calendar, Clock, Users, Copy, ExternalLink, Search, Filter } from "lucide-react"
import { toast } from "sonner"

interface ZoomMeeting {
    id: string
    meetingId: string
    topic: string
    description: string
    startTime: string
    duration: number
    joinUrl: string
    startUrl: string
    timezone: string
    host: {
        id: string
        name: string
        email: string
        role: string
    }
    status: string
    category: string
    maxParticipants: number
}

export default function MeetingsPage() {
    const { user, isLoading } = useAuth()
    const [meetings, setMeetings] = useState<ZoomMeeting[]>([])
    const [filteredMeetings, setFilteredMeetings] = useState<ZoomMeeting[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [categoryFilter, setCategoryFilter] = useState("all")

    useEffect(() => {
        fetchMeetings()
    }, [])

    useEffect(() => {
        filterMeetings()
    }, [meetings, searchTerm, statusFilter, categoryFilter])

    const fetchMeetings = async () => {
        try {
            const response = await fetch("/api/meetings/public")
            if (response.ok) {
                const data = await response.json()
                setMeetings(data.meetings || [])
            }
        } catch (error) {
            console.error("Error fetching meetings:", error)
        }
    }

    const filterMeetings = () => {
        let filtered = meetings

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(meeting =>
                meeting.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                meeting.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                meeting.host.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        // Filter by status
        if (statusFilter !== "all") {
            filtered = filtered.filter(meeting => meeting.status === statusFilter)
        }

        // Filter by category
        if (categoryFilter !== "all") {
            filtered = filtered.filter(meeting => meeting.category === categoryFilter)
        }

        setFilteredMeetings(filtered)
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success("Copied to clipboard!")
    }

    const formatDateTime = (dateTime: string) => {
        return new Date(dateTime).toLocaleString("en-ZW", {
            timeZone: "Africa/Harare",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "scheduled":
                return <Badge variant="default">Scheduled</Badge>
            case "live":
                return <Badge variant="destructive">Live Now</Badge>
            case "ended":
                return <Badge variant="secondary">Ended</Badge>
            case "cancelled":
                return <Badge variant="outline">Cancelled</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    const canJoinMeeting = (meeting: ZoomMeeting) => {
        const now = new Date()
        const startTime = new Date(meeting.startTime)
        const endTime = new Date(startTime.getTime() + meeting.duration * 60000)

        return now >= startTime && now <= endTime && meeting.status === "scheduled"
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading meetings...</p>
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
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm border">
                                <img
                                    src="/zimbabwe-coat-of-arms.jpg"
                                    alt="Zimbabwe Coat of Arms"
                                    className="h-8 w-8 object-contain"
                                />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-foreground">Virtual Meetings</h1>
                                <p className="text-xs text-muted-foreground">Join live learning sessions and webinars</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-6">
                {/* Search and Filters */}
                <div className="mb-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search meetings by topic, description, or host..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full sm:w-48">
                                <Filter className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="scheduled">Scheduled</SelectItem>
                                <SelectItem value="live">Live Now</SelectItem>
                                <SelectItem value="ended">Ended</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-full sm:w-48">
                                <SelectValue placeholder="Filter by category" />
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
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
                            <Video className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{meetings.length}</div>
                            <p className="text-xs text-muted-foreground">Available sessions</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Live Now</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {meetings.filter(m => m.status === "live").length}
                            </div>
                            <p className="text-xs text-muted-foreground">Active sessions</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">This Week</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {meetings.filter(m => {
                                    const meetingDate = new Date(m.startTime)
                                    const now = new Date()
                                    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
                                    return meetingDate >= now && meetingDate <= weekFromNow && m.status === "scheduled"
                                }).length}
                            </div>
                            <p className="text-xs text-muted-foreground">Upcoming</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {meetings.reduce((total, meeting) => total + meeting.duration, 0)}
                            </div>
                            <p className="text-xs text-muted-foreground">Minutes available</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Meetings List */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">
                        Available Meetings ({filteredMeetings.length})
                    </h2>

                    {filteredMeetings.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Video className="h-12 w-12 text-muted-foreground mb-4" />
                                <h3 className="text-lg font-medium mb-2">No meetings found</h3>
                                <p className="text-muted-foreground text-center mb-4">
                                    {meetings.length === 0
                                        ? "No meetings have been scheduled yet."
                                        : "No meetings match your current filters."}
                                </p>
                                {meetings.length > 0 && (
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setSearchTerm("")
                                            setStatusFilter("all")
                                            setCategoryFilter("all")
                                        }}
                                    >
                                        Clear Filters
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ) : (
                        filteredMeetings.map((meeting) => (
                            <Card key={meeting.id}>
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="flex items-center gap-2 mb-2">
                                                <Video className="h-5 w-5 text-primary" />
                                                {meeting.topic}
                                            </CardTitle>
                                            {meeting.description && (
                                                <CardDescription className="mb-2">
                                                    {meeting.description}
                                                </CardDescription>
                                            )}
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <span>Hosted by {meeting.host.name}</span>
                                                <span>•</span>
                                                <span>{meeting.host.role}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            {getStatusBadge(meeting.status)}
                                            <Badge variant="outline" className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {meeting.duration} min
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4" />
                                                {formatDateTime(meeting.startTime)}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Users className="h-4 w-4" />
                                                Up to {meeting.maxParticipants} participants
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {canJoinMeeting(meeting) && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => window.open(meeting.joinUrl, "_blank")}
                                                    className="bg-green-600 hover:bg-green-700"
                                                >
                                                    <ExternalLink className="mr-2 h-4 w-4" />
                                                    Join Meeting
                                                </Button>
                                            )}

                                            {!canJoinMeeting(meeting) && meeting.status === "scheduled" && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled
                                                >
                                                    <Clock className="mr-2 h-4 w-4" />
                                                    Meeting Not Started
                                                </Button>
                                            )}

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => copyToClipboard(meeting.joinUrl)}
                                            >
                                                <Copy className="mr-2 h-4 w-4" />
                                                Copy Join URL
                                            </Button>

                                            {user?.role === "admin" && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => window.open(meeting.startUrl, "_blank")}
                                                >
                                                    <Video className="mr-2 h-4 w-4" />
                                                    Start as Host
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

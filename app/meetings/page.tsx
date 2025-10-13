"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, Users, Video, Plus, Search, ExternalLink, AlertCircle, CheckCircle, XCircle, Home } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

interface Meeting {
    id: string
    topic: string
    description: string
    zoomMeetingId: string
    joinUrl: string
    startUrl: string
    host: {
        id: string
        name: string
        email: string
    }
    scheduledFor: string
    duration: number
    status: string
    category: string
    maxParticipants: number
    participants: any[]
}

export default function MeetingsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [meetings, setMeetings] = useState<Meeting[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] = useState("upcoming")
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

    const [createForm, setCreateForm] = useState({
        topic: "",
        description: "",
        startTime: "",
        duration: 60,
        category: "general",
    })
    const [createErrors, setCreateErrors] = useState<any>({})

    const canCreateMeeting = user?.role === "admin" || user?.role === "educator"

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        } else if (user) {
            loadMeetings()
        }
    }, [user, isLoading])

    const loadMeetings = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/zoom/meetings')
            if (res.ok) {
                const data = await res.json()
                setMeetings(data.meetings || [])
            } else {
                console.error('Failed to load meetings')
            }
        } catch (error) {
            console.error('Error loading meetings:', error)
            toast.error("Failed to load meetings")
        } finally {
            setLoading(false)
        }
    }

    const handleCreateMeeting = async () => {
        setCreateErrors({})

        const errors: any = {}
        if (!createForm.topic.trim() || createForm.topic.trim().length < 3) {
            errors.topic = "Topic must be at least 3 characters"
        }
        if (!createForm.startTime) {
            errors.startTime = "Please select a start time"
        }
        if (createForm.duration < 15 || createForm.duration > 480) {
            errors.duration = "Duration must be between 15 and 480 minutes"
        }
        // Ensure start time is in the future with slight skew allowance
        if (createForm.startTime) {
            const selected = new Date(createForm.startTime).getTime()
            const now = Date.now() - 2 * 60 * 1000
            if (selected <= now) {
                errors.startTime = "Start time must be in the future"
            }
        }

        if (Object.keys(errors).length > 0) {
            setCreateErrors(errors)
            return
        }

        try {
            toast.info("Creating meeting...")
            const res = await fetch('/api/zoom/create-meeting', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: createForm.topic,
                    description: createForm.description,
                    startTime: new Date(createForm.startTime).toISOString(),
                    duration: createForm.duration,
                    hostId: user?.id,
                })
            })

            if (res.ok) {
                toast.success("Meeting created successfully!")
                setIsCreateDialogOpen(false)
                setCreateForm({
                    topic: "",
                    description: "",
                    startTime: "",
                    duration: 60,
                    category: "general",
                })
                loadMeetings()
            } else {
                const error = await res.json().catch(() => ({}))
                toast.error(error?.error || "Failed to create meeting")
            }
        } catch (error) {
            console.error('Error creating meeting:', error)
            toast.error("Failed to create meeting")
        }
    }

    const handleJoinMeeting = (joinUrl: string) => {
        if (joinUrl && joinUrl.startsWith('http')) {
            window.open(joinUrl, '_blank')
            toast.success("Opening meeting in new tab...")
        } else {
            toast.error("Invalid meeting URL")
        }
    }

    const handleStartMeeting = (startUrl: string) => {
        if (startUrl && startUrl.startsWith('http')) {
            window.open(startUrl, '_blank')
            toast.success("Opening meeting as host...")
        } else {
            toast.error("Invalid meeting URL")
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "scheduled": return "bg-blue-100 text-blue-800"
            case "live": return "bg-green-100 text-green-800"
            case "ended": return "bg-gray-100 text-gray-800"
            case "cancelled": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "scheduled": return <Clock className="h-4 w-4" />
            case "live": return <CheckCircle className="h-4 w-4" />
            case "ended": return <XCircle className="h-4 w-4" />
            case "cancelled": return <AlertCircle className="h-4 w-4" />
            default: return <Clock className="h-4 w-4" />
        }
    }

    const getCategoryColor = (category: string) => {
        switch (category) {
            case "general": return "bg-gray-100 text-gray-800"
            case "training": return "bg-purple-100 text-purple-800"
            case "workshop": return "bg-orange-100 text-orange-800"
            case "meeting": return "bg-blue-100 text-blue-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const filteredMeetings = meetings.filter(meeting => {
        const matchesSearch = meeting.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
            meeting.description?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = categoryFilter === "all" || meeting.category === categoryFilter

        let matchesStatus = true
        if (statusFilter === "upcoming") {
            matchesStatus = meeting.status === "scheduled" && new Date(meeting.scheduledFor) > new Date()
        } else if (statusFilter === "past") {
            matchesStatus = meeting.status === "ended" || new Date(meeting.scheduledFor) < new Date()
        } else if (statusFilter !== "all") {
            matchesStatus = meeting.status === statusFilter
        }

        return matchesSearch && matchesCategory && matchesStatus
    })

    // Sort by scheduled time (upcoming first)
    const sortedMeetings = [...filteredMeetings].sort((a, b) => {
        return new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
    })

    if (loading) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="animate-pulse space-y-4">
                        <div className="h-12 bg-gray-200 rounded w-1/3"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-64 bg-gray-200 rounded"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                {/* Return Home Button */}
                <div className="mb-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(user?.role === 'admin' ? '/admin' : user?.role === 'educator' ? '/educator' : '/dashboard')}
                        className="gap-2"
                    >
                        <Home className="h-4 w-4" />
                        Return Home
                    </Button>
                </div>
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">Meetings & Webinars</h1>
                        <p className="text-muted-foreground">Join live sessions, workshops, and collaborative meetings</p>
                    </div>

                    {canCreateMeeting && (
                        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                            <DialogTrigger asChild>
                                <Button size="lg">
                                    <Plus className="h-5 w-5 mr-2" />
                                    Schedule Meeting
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Schedule New Meeting</DialogTitle>
                                    <DialogDescription>Create a Zoom meeting for your students or colleagues</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="topic">Meeting Topic *</Label>
                                        <Input
                                            id="topic"
                                            value={createForm.topic}
                                            onChange={(e) => setCreateForm(prev => ({ ...prev, topic: e.target.value }))}
                                            placeholder="e.g., Python Programming Workshop"
                                        />
                                        {createErrors.topic && <p className="text-xs text-red-600 mt-1">{createErrors.topic}</p>}
                                    </div>

                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={createForm.description}
                                            onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                                            placeholder="Describe what will be covered in this meeting..."
                                            rows={3}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="startTime">Start Time *</Label>
                                            <Input
                                                id="startTime"
                                                type="datetime-local"
                                                value={createForm.startTime}
                                                onChange={(e) => setCreateForm(prev => ({ ...prev, startTime: e.target.value }))}
                                                min={new Date().toISOString().slice(0, 16)}
                                            />
                                            {createErrors.startTime && <p className="text-xs text-red-600 mt-1">{createErrors.startTime}</p>}
                                        </div>

                                        <div>
                                            <Label htmlFor="duration">Duration (minutes) *</Label>
                                            <Input
                                                id="duration"
                                                type="number"
                                                value={createForm.duration}
                                                onChange={(e) => setCreateForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                                                min={15}
                                                max={480}
                                            />
                                            {createErrors.duration && <p className="text-xs text-red-600 mt-1">{createErrors.duration}</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="category">Category</Label>
                                        <Select
                                            value={createForm.category}
                                            onValueChange={(value) => setCreateForm(prev => ({ ...prev, category: value }))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="general">General</SelectItem>
                                                <SelectItem value="training">Training</SelectItem>
                                                <SelectItem value="workshop">Workshop</SelectItem>
                                                <SelectItem value="meeting">Meeting</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex gap-2 pt-4">
                                        <Button onClick={handleCreateMeeting} className="flex-1">
                                            <Video className="h-4 w-4 mr-2" />
                                            Create Meeting
                                        </Button>
                                        <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search meetings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full md:w-48">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Meetings</SelectItem>
                            <SelectItem value="upcoming">Upcoming</SelectItem>
                            <SelectItem value="live">Live Now</SelectItem>
                            <SelectItem value="past">Past</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-full md:w-48">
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

                {/* Meetings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedMeetings.map((meeting) => {
                        const isHost = user?.id === meeting.host.id
                        const meetingDate = new Date(meeting.scheduledFor as any)
                        const isDateValid = !isNaN(meetingDate.getTime())
                        const nowDate = new Date()
                        const isPast = isDateValid ? meetingDate < nowDate : false
                        const isUpcoming = isDateValid ? (!isPast && meeting.status === "scheduled") : meeting.status === "scheduled"

                        return (
                            <Card key={meeting.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge className={getCategoryColor(meeting.category)}>
                                            {meeting.category}
                                        </Badge>
                                        <Badge className={getStatusColor(meeting.status)} variant="outline">
                                            <span className="flex items-center gap-1">
                                                {getStatusIcon(meeting.status)}
                                                {meeting.status}
                                            </span>
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-xl line-clamp-2">{meeting.topic}</CardTitle>
                                    <CardDescription className="line-clamp-3">{meeting.description}</CardDescription>
                                </CardHeader>

                                <CardContent className="flex-1 flex flex-col justify-between">
                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            {isDateValid ? format(meetingDate, "MMM dd, yyyy") : "TBD"}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="h-4 w-4" />
                                            {isDateValid ? format(meetingDate, "hh:mm a") : "--:--"} • {meeting.duration} min
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            Host: {meeting.host.name}
                                            {isHost && <Badge variant="secondary" className="text-xs">You</Badge>}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        {isHost && isUpcoming ? (
                                            <Button
                                                className="flex-1"
                                                onClick={() => handleStartMeeting(meeting.startUrl)}
                                            >
                                                <Video className="h-4 w-4 mr-2" />
                                                Start Meeting
                                            </Button>
                                        ) : isUpcoming ? (
                                            <Button
                                                className="flex-1"
                                                onClick={() => handleJoinMeeting(meeting.joinUrl)}
                                            >
                                                <ExternalLink className="h-4 w-4 mr-2" />
                                                Join Meeting
                                            </Button>
                                        ) : (
                                            <Button className="flex-1" variant="secondary" disabled>
                                                {isPast ? "Meeting Ended" : "Not Available"}
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {sortedMeetings.length === 0 && (
                    <div className="text-center py-12">
                        <Video className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-xl font-medium mb-2">No meetings found</h3>
                        <p className="text-muted-foreground mb-4">
                            {canCreateMeeting
                                ? "Schedule your first meeting to get started"
                                : "Check back later for upcoming meetings"}
                        </p>
                        {canCreateMeeting && (
                            <Button onClick={() => setIsCreateDialogOpen(true)}>
                                <Plus className="h-4 w-4 mr-2" />
                                Schedule Meeting
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

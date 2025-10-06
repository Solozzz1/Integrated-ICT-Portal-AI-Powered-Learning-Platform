"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Video, Plus, Calendar, Clock, Users, Copy, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { RoleGuard } from "@/components/auth/role-guard"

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

export default function EducatorSessionsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [meetings, setMeetings] = useState<ZoomMeeting[]>([])
    const [isCreating, setIsCreating] = useState(false)
    const [newMeeting, setNewMeeting] = useState({
        topic: "",
        description: "",
        startTime: "",
        duration: 60,
    })
    const [meetingErrors, setMeetingErrors] = useState<{ topic?: string; startTime?: string; duration?: string }>({})

    useEffect(() => {
        if (user?.role === "educator") {
            fetchMeetings()
        }
    }, [user])

    const fetchMeetings = async () => {
        try {
            const response = await fetch("/api/zoom/meetings")
            if (response.ok) {
                const data = await response.json()
                setMeetings(data.meetings || [])
            }
        } catch (error) {
            console.error("Error fetching meetings:", error)
        }
    }

    const createMeeting = async () => {
        setMeetingErrors({})

        const errors: { topic?: string; startTime?: string; duration?: string } = {}
        if (!newMeeting.topic.trim() || newMeeting.topic.trim().length < 5) {
            errors.topic = "Topic must be at least 5 characters"
        }
        if (!newMeeting.startTime) {
            errors.startTime = "Please select a start date and time"
        } else {
            const startDate = new Date(newMeeting.startTime)
            const now = new Date()
            if (startDate <= now) {
                errors.startTime = "Start time must be in the future"
            }
        }
        if (newMeeting.duration < 15 || newMeeting.duration > 480) {
            errors.duration = "Duration must be between 15 and 480 minutes"
        }
        if (Object.keys(errors).length > 0) {
            setMeetingErrors(errors)
            return
        }

        setIsCreating(true)
        try {
            const response = await fetch("/api/zoom/create-meeting", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    topic: newMeeting.topic,
                    description: newMeeting.description,
                    startTime: newMeeting.startTime,
                    duration: newMeeting.duration,
                    hostId: user?.id,
                }),
            })

            if (response.ok) {
                const meeting = await response.json()
                setMeetings((prev) => [...prev, meeting])
                setNewMeeting({ topic: "", description: "", startTime: "", duration: 60 })
                toast.success("Zoom meeting created successfully!")
            } else {
                const error = await response.json()
                toast.error(error.error || "Failed to create meeting")
            }
        } catch (error) {
            console.error("Error creating meeting:", error)
            toast.error("Failed to create meeting")
        } finally {
            setIsCreating(false)
        }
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

    return (
        <RoleGuard allowedRoles={["educator"]}>
            <div className="min-h-screen bg-background">
                {/* Header */}
                <header className="border-b border-border bg-card">
                    <div className="flex h-16 items-center justify-between px-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" onClick={() => router.push("/educator")}>
                                ← Back to Educator Dashboard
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
                                    <h1 className="text-xl font-bold text-foreground">Live Sessions</h1>
                                    <p className="text-xs text-muted-foreground">Schedule and manage virtual learning sessions</p>
                                </div>
                            </div>
                        </div>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Schedule Session
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Schedule New Live Session</DialogTitle>
                                    <DialogDescription>Create a new virtual learning session for your students.</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="topic">Session Topic *</Label>
                                        <Input
                                            id="topic"
                                            placeholder="e.g., Python Programming Workshop"
                                            value={newMeeting.topic}
                                            onChange={(e) => setNewMeeting((prev) => ({ ...prev, topic: e.target.value }))}
                                        />
                                        {meetingErrors.topic && <p className="text-xs text-red-600 mt-1">{meetingErrors.topic}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            placeholder="Brief description of the session content and objectives..."
                                            value={newMeeting.description}
                                            onChange={(e) => setNewMeeting((prev) => ({ ...prev, description: e.target.value }))}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="startTime">Start Date & Time *</Label>
                                            <Input
                                                id="startTime"
                                                type="datetime-local"
                                                value={newMeeting.startTime}
                                                onChange={(e) => setNewMeeting((prev) => ({ ...prev, startTime: e.target.value }))}
                                            />
                                            {meetingErrors.startTime && <p className="text-xs text-red-600 mt-1">{meetingErrors.startTime}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="duration">Duration (minutes)</Label>
                                            <Input
                                                id="duration"
                                                type="number"
                                                min="15"
                                                max="480"
                                                value={newMeeting.duration}
                                                onChange={(e) =>
                                                    setNewMeeting((prev) => ({ ...prev, duration: Number.parseInt(e.target.value) }))
                                                }
                                            />
                                            {meetingErrors.duration && <p className="text-xs text-red-600 mt-1">{meetingErrors.duration}</p>}
                                        </div>
                                    </div>
                                    <Button onClick={createMeeting} disabled={isCreating} className="w-full">
                                        {isCreating ? "Creating..." : "Schedule Session"}
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </header>

                <div className="p-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">My Sessions</CardTitle>
                                <Video className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{meetings.length}</div>
                                <p className="text-xs text-muted-foreground">Scheduled sessions</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {
                                        meetings.filter((m) => {
                                            const meetingDate = new Date(m.startTime)
                                            const now = new Date()
                                            const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
                                            return meetingDate >= now && meetingDate <= weekFromNow
                                        }).length
                                    }
                                </div>
                                <p className="text-xs text-muted-foreground">Upcoming sessions</p>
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
                                <p className="text-xs text-muted-foreground">Minutes scheduled</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sessions List */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold">My Live Sessions</h2>

                        {meetings.length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <Video className="h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-lg font-medium mb-2">No sessions scheduled</h3>
                                    <p className="text-muted-foreground text-center mb-4">
                                        Create your first live session to start teaching virtually.
                                    </p>
                                    <Button onClick={() => router.push("/meetings")}>
                                        View All Meetings
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            meetings.map((meeting, idx) => (
                                <Card key={meeting.meetingId}>
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Video className="h-5 w-5 text-primary" />
                                                    {meeting.topic}
                                                </CardTitle>
                                                {meeting.description && (
                                                    <CardDescription className="mt-2">
                                                        {meeting.description}
                                                    </CardDescription>
                                                )}
                                                <CardDescription className="mt-2">Session ID: {meeting.meetingId}</CardDescription>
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
                                                    {meeting.timezone}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <Button variant="outline" size="sm" onClick={() => copyToClipboard(meeting.joinUrl)}>
                                                    <Copy className="mr-2 h-4 w-4" />
                                                    Copy Join URL
                                                </Button>
                                                <Button variant="outline" size="sm" onClick={() => window.open(meeting.joinUrl, "_blank")}>
                                                    <ExternalLink className="mr-2 h-4 w-4" />
                                                    Join Session
                                                </Button>
                                                <Button size="sm" onClick={() => window.open(meeting.startUrl, "_blank")}>
                                                    <Video className="mr-2 h-4 w-4" />
                                                    Start as Host
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>

                    {/* Quick Links */}
                    <div className="mt-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                                <CardDescription>Access related features and resources</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-4">
                                    <Button variant="outline" onClick={() => router.push("/meetings")}>
                                        <Users className="mr-2 h-4 w-4" />
                                        View All Public Meetings
                                    </Button>
                                    <Button variant="outline" onClick={() => router.push("/forum")}>
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Schedule from Forum
                                    </Button>
                                    <Button variant="outline" onClick={() => router.push("/educator")}>
                                        <Video className="mr-2 h-4 w-4" />
                                        Back to Dashboard
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
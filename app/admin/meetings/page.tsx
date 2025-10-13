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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Calendar, Clock, Users, Video, Plus, Search, ExternalLink, Copy, Trash2, Edit, CheckCircle } from "lucide-react"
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
    createdAt: string
}

export default function AdminMeetingsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [meetings, setMeetings] = useState<Meeting[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

    const [createForm, setCreateForm] = useState({
        topic: "",
        description: "",
        startTime: "",
        duration: 60,
        category: "general",
        maxParticipants: 100,
    })
    const [createErrors, setCreateErrors] = useState<any>({})

    useEffect(() => {
        if (!isLoading && (!user || (user.role !== "admin" && user.role !== "educator"))) {
            router.push("/")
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
                const data = await res.json()
                toast.success("Meeting created successfully!")

                // Show meeting links
                if (data.joinUrl) {
                    navigator.clipboard.writeText(data.joinUrl)
                    toast.info("Join URL copied to clipboard!")
                }

                setIsCreateDialogOpen(false)
                setCreateForm({
                    topic: "",
                    description: "",
                    startTime: "",
                    duration: 60,
                    category: "general",
                    maxParticipants: 100,
                })
                loadMeetings()
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to create meeting")
            }
        } catch (error) {
            console.error('Error creating meeting:', error)
            toast.error("Failed to create meeting")
        }
    }

    const handleCopyJoinUrl = (joinUrl: string) => {
        navigator.clipboard.writeText(joinUrl)
        toast.success("Join URL copied to clipboard!")
    }

    const handleDeleteMeeting = async (meetingId: string) => {
        try {
            const res = await fetch(`/api/zoom/meetings/${meetingId}`, {
                method: 'DELETE',
            })

            if (res.ok) {
                toast.success("Meeting deleted")
                setMeetings(prev => prev.filter(m => m.id !== meetingId))
            } else {
                toast.error("Failed to delete meeting")
            }
        } catch (error) {
            console.error('Error deleting meeting:', error)
            toast.error("Failed to delete meeting")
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

    const filteredMeetings = meetings.filter(meeting =>
        meeting.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
        meeting.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                <Card>
                    <CardHeader>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <CardTitle className="text-2xl">Meeting Management</CardTitle>
                                <CardDescription>Schedule and manage Zoom meetings and webinars</CardDescription>
                            </div>

                            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Schedule Meeting
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                        <DialogTitle>Schedule New Meeting</DialogTitle>
                                        <DialogDescription>Create a Zoom meeting for your students or team</DialogDescription>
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
                                                placeholder="Describe what will be covered..."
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
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                                Create Meeting
                                            </Button>
                                            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>

                    <CardContent>
                        {/* Search */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search meetings..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* Meetings Table */}
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Meeting</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Scheduled For</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Host</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                Loading meetings...
                                            </TableCell>
                                        </TableRow>
                                    ) : filteredMeetings.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No meetings found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredMeetings.map((meeting) => {
                                            const isHost = user?.id === meeting.host.id
                                            const meetingDate = new Date(meeting.scheduledFor)
                                            const isPast = meetingDate < new Date()

                                            return (
                                                <TableRow key={meeting.id}>
                                                    <TableCell>
                                                        <div>
                                                            <div className="font-medium">{meeting.topic}</div>
                                                            <div className="text-sm text-muted-foreground line-clamp-1">
                                                                {meeting.description}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getCategoryColor(meeting.category)} variant="outline">
                                                            {meeting.category}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            <div>{format(meetingDate, "MMM dd, yyyy")}</div>
                                                            <div className="text-muted-foreground">{format(meetingDate, "hh:mm a")}</div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{meeting.duration} min</TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColor(meeting.status)}>
                                                            {meeting.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            {meeting.host.name}
                                                            {isHost && <Badge variant="secondary" className="ml-2 text-xs">You</Badge>}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex gap-2">
                                                            {isHost ? (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleStartMeeting(meeting.startUrl)}
                                                                    disabled={isPast}
                                                                >
                                                                    <Video className="h-4 w-4" />
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleJoinMeeting(meeting.joinUrl)}
                                                                    disabled={isPast}
                                                                >
                                                                    <ExternalLink className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => handleCopyJoinUrl(meeting.joinUrl)}
                                                            >
                                                                <Copy className="h-4 w-4" />
                                                            </Button>
                                                            {isHost && (
                                                                <AlertDialog>
                                                                    <AlertDialogTrigger asChild>
                                                                        <Button size="sm" variant="outline">
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </AlertDialogTrigger>
                                                                    <AlertDialogContent>
                                                                        <AlertDialogHeader>
                                                                            <AlertDialogTitle>Delete Meeting</AlertDialogTitle>
                                                                            <AlertDialogDescription>
                                                                                Are you sure you want to delete "{meeting.topic}"? This action cannot be undone.
                                                                            </AlertDialogDescription>
                                                                        </AlertDialogHeader>
                                                                        <AlertDialogFooter>
                                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                            <AlertDialogAction onClick={() => handleDeleteMeeting(meeting.id)}>
                                                                                Delete
                                                                            </AlertDialogAction>
                                                                        </AlertDialogFooter>
                                                                    </AlertDialogContent>
                                                                </AlertDialog>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )

    function handleStartMeeting(startUrl: string) {
        if (startUrl && startUrl.startsWith('http')) {
            window.open(startUrl, '_blank')
            toast.success("Opening meeting as host...")
        } else {
            toast.error("Invalid meeting URL")
        }
    }

    function handleJoinMeeting(joinUrl: string) {
        if (joinUrl && joinUrl.startsWith('http')) {
            window.open(joinUrl, '_blank')
            toast.success("Joining meeting...")
        } else {
            toast.error("Invalid meeting URL")
        }
    }

    function handleCopyJoinUrl(joinUrl: string) {
        navigator.clipboard.writeText(joinUrl)
        toast.success("Join URL copied to clipboard!")
    }

    function handleDeleteMeeting(meetingId: string) {
        // Delete implementation
        setMeetings(prev => prev.filter(m => m.id !== meetingId))
        toast.success("Meeting deleted")
    }

    function getStatusColor(status: string) {
        switch (status) {
            case "scheduled": return "bg-blue-100 text-blue-800"
            case "live": return "bg-green-100 text-green-800"
            case "ended": return "bg-gray-100 text-gray-800"
            case "cancelled": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    function getCategoryColor(category: string) {
        switch (category) {
            case "general": return "bg-gray-100 text-gray-800"
            case "training": return "bg-purple-100 text-purple-800"
            case "workshop": return "bg-orange-100 text-orange-800"
            case "meeting": return "bg-blue-100 text-blue-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }
}



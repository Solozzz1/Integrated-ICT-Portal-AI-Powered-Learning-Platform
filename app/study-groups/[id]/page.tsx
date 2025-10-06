"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    ArrowLeft,
    Users,
    Plus,
    Calendar,
    Clock,
    Video,
    MessageSquare,
    Settings,
    UserPlus,
    Lock,
    Globe,
    MapPin,
    Star
} from "lucide-react"

interface StudyGroup {
    id: string
    name: string
    description: string
    topic: string
    maxMembers: number
    isPrivate: boolean
    createdBy: {
        name: string
        email: string
    }
    createdAt: string
    memberCount: number
    isJoined: boolean
    members: Array<{
        id: string
        user: {
            id: string
            name: string
            email: string
        }
        role: string
        joinedAt: string
    }>
}

interface StudyGroupMeeting {
    id: string
    title: string
    description?: string
    scheduledFor: string
    duration: number
    zoomUrl?: string
    status: string
    createdAt: string
}

interface ChatMessage {
    id: string
    content: string
    createdAt: string
    user: {
        id: string
        name: string
        email: string
    }
}

export default function StudyGroupPage({ params }: { params: { id: string } }) {
    const { user } = useAuth()
    const router = useRouter()
    const [studyGroup, setStudyGroup] = useState<StudyGroup | null>(null)
    const [meetings, setMeetings] = useState<StudyGroupMeeting[]>([])
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
    const [newMessage, setNewMessage] = useState("")
    const [isSendingMessage, setIsSendingMessage] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isCreateMeetingOpen, setIsCreateMeetingOpen] = useState(false)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [meetingFormData, setMeetingFormData] = useState({
        title: "",
        description: "",
        scheduledFor: "",
        duration: 60,
        zoomUrl: ""
    })
    const [settingsFormData, setSettingsFormData] = useState({
        name: "",
        description: "",
        topic: "",
        maxMembers: 10,
        isPrivate: false
    })

    useEffect(() => {
        loadStudyGroup()
        loadMeetings()
    }, [params.id])

    useEffect(() => {
        if (studyGroup?.isJoined) {
            loadChatMessages()
        }
    }, [studyGroup?.isJoined])

    const loadStudyGroup = async () => {
        try {
            const res = await fetch(`/api/study-groups/${params.id}`)

            if (res.ok) {
                const data = await res.json()
                setStudyGroup(data.studyGroup)
            } else {
                const errorData = await res.json()
                setError(errorData.error || "Failed to load study group")
            }
        } catch (error) {
            console.error("Error loading study group:", error)
            setError("Network error loading study group")
        } finally {
            setLoading(false)
        }
    }

    const loadMeetings = async () => {
        try {
            const res = await fetch(`/api/study-groups/${params.id}/meetings`)

            if (res.ok) {
                const data = await res.json()
                setMeetings(data.meetings)
            } else {
                console.error("Failed to load meetings")
            }
        } catch (error) {
            console.error("Error loading meetings:", error)
        }
    }

    const loadChatMessages = async () => {
        try {
            const res = await fetch(`/api/study-groups/${params.id}/chat?limit=50`)

            if (res.ok) {
                const data = await res.json()
                setChatMessages(data.messages)
            } else {
                console.error("Failed to load chat messages")
            }
        } catch (error) {
            console.error("Error loading chat messages:", error)
        }
    }

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return

        setIsSendingMessage(true)
        try {
            const res = await fetch(`/api/study-groups/${params.id}/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: newMessage })
            })

            if (res.ok) {
                const data = await res.json()
                setChatMessages(prev => [...prev, data.message])
                setNewMessage("")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error sending message:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsSendingMessage(false)
        }
    }

    const handleUpdateSettings = async () => {
        setIsCreating(true)
        try {
            const res = await fetch(`/api/study-groups/${params.id}/settings`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settingsFormData)
            })

            if (res.ok) {
                const data = await res.json()
                setStudyGroup(prev => prev ? { ...prev, ...data.studyGroup } : null)
                setIsSettingsOpen(false)
                alert("Settings updated successfully!")
                loadStudyGroup()
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error updating settings:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsCreating(false)
        }
    }

    const loadSettings = async () => {
        try {
            const res = await fetch(`/api/study-groups/${params.id}/settings`)

            if (res.ok) {
                const data = await res.json()
                if (data.canEdit && data.settings) {
                    setSettingsFormData({
                        name: data.settings.name,
                        description: data.settings.description || "",
                        topic: data.settings.topic,
                        maxMembers: data.settings.maxMembers,
                        isPrivate: data.settings.isPrivate
                    })
                }
            }
        } catch (error) {
            console.error("Error loading settings:", error)
        }
    }

    const handleJoinGroup = async () => {
        try {
            const res = await fetch(`/api/study-groups/${params.id}/join`, {
                method: "POST"
            })

            if (res.ok) {
                setStudyGroup(prev => prev ? { ...prev, isJoined: true, memberCount: prev.memberCount + 1 } : null)
                alert("Successfully joined the study group!")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error joining group:", error)
            alert("Network error. Please try again.")
        }
    }

    const handleLeaveGroup = async () => {
        if (!confirm("Are you sure you want to leave this study group?")) {
            return
        }

        try {
            const res = await fetch(`/api/study-groups/${params.id}/join`, {
                method: "DELETE"
            })

            if (res.ok) {
                alert("Successfully left the study group!")
                router.push("/study-groups")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error leaving group:", error)
            alert("Network error. Please try again.")
        }
    }

    const handleCreateMeeting = async () => {
        if (!meetingFormData.title.trim() || !meetingFormData.scheduledFor) {
            alert("Please fill in all required fields")
            return
        }

        setIsCreating(true)
        try {
            const res = await fetch(`/api/study-groups/${params.id}/meetings`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(meetingFormData)
            })

            if (res.ok) {
                const result = await res.json()
                setMeetings(prev => [result.meeting, ...prev])
                setIsCreateMeetingOpen(false)
                setMeetingFormData({
                    title: "",
                    description: "",
                    scheduledFor: "",
                    duration: 60,
                    zoomUrl: ""
                })
                alert("Meeting created successfully!")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error creating meeting:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsCreating(false)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading study group...</p>
                </div>
            </div>
        )
    }

    if (error || !studyGroup) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Study Group Not Found</h1>
                    <p className="text-muted-foreground mb-4">
                        {error || "The study group you're looking for doesn't exist or has been removed."}
                    </p>
                    <Button onClick={() => router.push("/study-groups")}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Study Groups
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
                        <Button variant="ghost" onClick={() => router.push("/study-groups")}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Study Groups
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
                                <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                                    {studyGroup.name}
                                    {studyGroup.isPrivate && <Lock className="h-4 w-4 text-muted-foreground" />}
                                </h1>
                                <p className="text-sm text-muted-foreground">{studyGroup.topic}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {studyGroup.isJoined ? (
                            <Button variant="outline" onClick={handleLeaveGroup}>
                                Leave Group
                            </Button>
                        ) : (
                            <Button onClick={handleJoinGroup}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Join Group
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-6 py-8">
                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="members">Members</TabsTrigger>
                        <TabsTrigger value="meetings">Meetings</TabsTrigger>
                        <TabsTrigger value="chat" disabled={!studyGroup.isJoined}>Chat</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Main Content */}
                            <div className="lg:col-span-2 space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>About This Group</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">{studyGroup.description}</p>
                                        <div className="flex items-center gap-4 mt-4">
                                            <Badge variant="outline">{studyGroup.topic}</Badge>
                                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                <Users className="h-4 w-4" />
                                                {studyGroup.memberCount}/{studyGroup.maxMembers} members
                                            </div>
                                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                {studyGroup.isPrivate ? (
                                                    <><Lock className="h-4 w-4" /> Private</>
                                                ) : (
                                                    <><Globe className="h-4 w-4" /> Public</>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Recent Meetings */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recent Meetings</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {meetings.length > 0 ? (
                                            <div className="space-y-4">
                                                {meetings.slice(0, 3).map((meeting) => (
                                                    <div key={meeting.id} className="flex items-center gap-4 p-4 rounded-lg border">
                                                        <div className="flex-shrink-0">
                                                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                                                <Video className="h-6 w-6 text-primary" />
                                                            </div>
                                                        </div>
                                                        <div className="flex-1">
                                                            <h4 className="font-medium">{meeting.title}</h4>
                                                            <p className="text-sm text-muted-foreground">{meeting.description}</p>
                                                            <div className="flex items-center gap-4 mt-1">
                                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                    <Calendar className="h-3 w-3" />
                                                                    {formatDate(meeting.scheduledFor)}
                                                                </div>
                                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                    <Clock className="h-3 w-3" />
                                                                    {meeting.duration} minutes
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button size="sm" variant="outline">
                                                                <Video className="h-4 w-4 mr-2" />
                                                                Join
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-muted-foreground">No meetings scheduled yet.</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-6">
                                {/* Group Stats */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Group Stats</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Members</span>
                                            <span className="font-medium">{studyGroup.memberCount}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Meetings</span>
                                            <span className="font-medium">{meetings.length}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Created</span>
                                            <span className="font-medium">
                                                {new Date(studyGroup.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Group Actions */}
                                {studyGroup.isJoined && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Group Actions</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <Dialog open={isSettingsOpen} onOpenChange={(open) => {
                                                setIsSettingsOpen(open)
                                                if (open) loadSettings()
                                            }}>
                                                <DialogTrigger asChild>
                                                    <Button className="w-full" variant="outline">
                                                        <Settings className="mr-2 h-4 w-4" />
                                                        Group Settings
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-2xl">
                                                    <DialogHeader>
                                                        <DialogTitle>Group Settings</DialogTitle>
                                                        <DialogDescription>
                                                            Update the study group settings. Only the owner can edit these settings.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="space-y-4">
                                                        <div>
                                                            <Label htmlFor="settings-name">Group Name</Label>
                                                            <Input
                                                                id="settings-name"
                                                                value={settingsFormData.name}
                                                                onChange={(e) => setSettingsFormData({ ...settingsFormData, name: e.target.value })}
                                                                placeholder="Enter group name..."
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label htmlFor="settings-description">Description</Label>
                                                            <Textarea
                                                                id="settings-description"
                                                                value={settingsFormData.description}
                                                                onChange={(e) => setSettingsFormData({ ...settingsFormData, description: e.target.value })}
                                                                placeholder="Describe the group..."
                                                                rows={3}
                                                            />
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <Label htmlFor="settings-topic">Topic</Label>
                                                                <Input
                                                                    id="settings-topic"
                                                                    value={settingsFormData.topic}
                                                                    onChange={(e) => setSettingsFormData({ ...settingsFormData, topic: e.target.value })}
                                                                    placeholder="e.g., Programming, AI..."
                                                                />
                                                            </div>
                                                            <div>
                                                                <Label htmlFor="settings-maxMembers">Max Members</Label>
                                                                <Input
                                                                    id="settings-maxMembers"
                                                                    type="number"
                                                                    min="2"
                                                                    max="100"
                                                                    value={settingsFormData.maxMembers}
                                                                    onChange={(e) => setSettingsFormData({ ...settingsFormData, maxMembers: parseInt(e.target.value) || 10 })}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <input
                                                                type="checkbox"
                                                                id="settings-private"
                                                                checked={settingsFormData.isPrivate}
                                                                onChange={(e) => setSettingsFormData({ ...settingsFormData, isPrivate: e.target.checked })}
                                                                className="rounded border-gray-300"
                                                            />
                                                            <Label htmlFor="settings-private" className="cursor-pointer">
                                                                Make this group private
                                                            </Label>
                                                        </div>
                                                        <div className="flex justify-end gap-2">
                                                            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
                                                                Cancel
                                                            </Button>
                                                            <Button onClick={handleUpdateSettings} disabled={isCreating}>
                                                                {isCreating ? "Saving..." : "Save Settings"}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="members" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Group Members</CardTitle>
                                <CardDescription>
                                    {studyGroup.memberCount} members in this group
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {studyGroup.members.map((member) => (
                                        <div key={member.id} className="flex items-center gap-4 p-4 rounded-lg border">
                                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium">
                                                    {member.user.name.charAt(0)}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium">{member.user.name}</h4>
                                                <p className="text-sm text-muted-foreground">{member.user.email}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge variant={member.role === "owner" ? "default" : "secondary"}>
                                                        {member.role}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground">
                                                        Joined {new Date(member.joinedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="meetings" className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold">Meetings</h2>
                                <p className="text-muted-foreground">Schedule and manage group meetings</p>
                            </div>
                            {studyGroup.isJoined && (
                                <Dialog open={isCreateMeetingOpen} onOpenChange={setIsCreateMeetingOpen}>
                                    <DialogTrigger asChild>
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Schedule Meeting
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                        <DialogHeader>
                                            <DialogTitle>Schedule Meeting</DialogTitle>
                                            <DialogDescription>
                                                Create a new meeting for this study group.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="meeting-title">Meeting Title</Label>
                                                <Input
                                                    id="meeting-title"
                                                    value={meetingFormData.title}
                                                    onChange={(e) => setMeetingFormData({ ...meetingFormData, title: e.target.value })}
                                                    placeholder="Enter meeting title..."
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="meeting-description">Description</Label>
                                                <Textarea
                                                    id="meeting-description"
                                                    value={meetingFormData.description}
                                                    onChange={(e) => setMeetingFormData({ ...meetingFormData, description: e.target.value })}
                                                    placeholder="Describe the meeting..."
                                                    rows={3}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="meeting-date">Date & Time</Label>
                                                    <Input
                                                        id="meeting-date"
                                                        type="datetime-local"
                                                        value={meetingFormData.scheduledFor}
                                                        onChange={(e) => setMeetingFormData({ ...meetingFormData, scheduledFor: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="meeting-duration">Duration (minutes)</Label>
                                                    <Input
                                                        id="meeting-duration"
                                                        type="number"
                                                        min="15"
                                                        max="480"
                                                        value={meetingFormData.duration}
                                                        onChange={(e) => setMeetingFormData({ ...meetingFormData, duration: parseInt(e.target.value) || 60 })}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor="meeting-zoom">Zoom URL (optional)</Label>
                                                <Input
                                                    id="meeting-zoom"
                                                    value={meetingFormData.zoomUrl}
                                                    onChange={(e) => setMeetingFormData({ ...meetingFormData, zoomUrl: e.target.value })}
                                                    placeholder="https://zoom.us/j/..."
                                                />
                                            </div>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" onClick={() => setIsCreateMeetingOpen(false)}>
                                                    Cancel
                                                </Button>
                                                <Button onClick={handleCreateMeeting} disabled={isCreating}>
                                                    {isCreating ? "Creating..." : "Schedule Meeting"}
                                                </Button>
                                            </div>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            )}
                        </div>

                        {meetings.length > 0 ? (
                            <div className="space-y-4">
                                {meetings.map((meeting) => (
                                    <Card key={meeting.id}>
                                        <CardContent className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="flex-shrink-0">
                                                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                                        <Video className="h-6 w-6 text-primary" />
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium">{meeting.title}</h4>
                                                    <p className="text-sm text-muted-foreground">{meeting.description}</p>
                                                    <div className="flex items-center gap-4 mt-2">
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Calendar className="h-3 w-3" />
                                                            {formatDate(meeting.scheduledFor)}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Clock className="h-3 w-3" />
                                                            {meeting.duration} minutes
                                                        </div>
                                                        <Badge variant="outline">{meeting.status}</Badge>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button size="sm" variant="outline">
                                                        <Video className="h-4 w-4 mr-2" />
                                                        Join
                                                    </Button>
                                                    <Button size="sm">
                                                        Add to Calendar
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-medium mb-2">No meetings scheduled</h3>
                                    <p className="text-muted-foreground mb-4">
                                        Schedule your first meeting to start collaborating.
                                    </p>
                                    {studyGroup.isJoined && (
                                        <Button onClick={() => setIsCreateMeetingOpen(true)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Schedule Meeting
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="chat" className="space-y-6">
                        <Card className="h-[600px] flex flex-col">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    Group Chat
                                </CardTitle>
                                <CardDescription>
                                    Chat with other members in real-time
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col p-0">
                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                    {chatMessages.length > 0 ? (
                                        chatMessages.map((message) => {
                                            const isOwnMessage = message.user.id === user?.id
                                            return (
                                                <div
                                                    key={message.id}
                                                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            {!isOwnMessage && (
                                                                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs">
                                                                    {message.user.name.charAt(0)}
                                                                </div>
                                                            )}
                                                            <span className="text-xs text-muted-foreground">
                                                                {isOwnMessage ? 'You' : message.user.name}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {new Date(message.createdAt).toLocaleTimeString([], {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </span>
                                                        </div>
                                                        <div
                                                            className={`rounded-lg p-3 ${
                                                                isOwnMessage
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'bg-muted'
                                                            }`}
                                                        >
                                                            <p className="text-sm whitespace-pre-wrap break-words">
                                                                {message.content}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    ) : (
                                        <div className="text-center py-12 text-muted-foreground">
                                            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No messages yet. Start the conversation!</p>
                                        </div>
                                    )}
                                </div>

                                {/* Message Input */}
                                <div className="border-t p-4">
                                    <div className="flex gap-2">
                                        <Textarea
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault()
                                                    handleSendMessage()
                                                }
                                            }}
                                            placeholder="Type your message... (Press Enter to send)"
                                            className="flex-1 min-h-[60px] max-h-[120px] resize-none"
                                            rows={2}
                                        />
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={isSendingMessage || !newMessage.trim()}
                                            className="self-end"
                                        >
                                            {isSendingMessage ? "Sending..." : "Send"}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Shift + Enter for new line
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

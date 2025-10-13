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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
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
    Users,
    Plus,
    Search,
    Calendar,
    Clock,
    Video,
    MessageSquare,
    Home,
    BookOpen,
    Lock,
    Globe,
    UserPlus,
    Settings,
    Filter,
    MapPin,
    Star
} from "lucide-react"

interface StudyGroup {
    id: string
    name: string
    description: string
    topic: string
    maxMembers: number
    currentMembers: number
    isPrivate: boolean
    createdBy: {
        name: string
        avatar: string
    }
    createdAt: string
    nextMeeting?: {
        title: string
        scheduledFor: string
        duration: number
    }
    tags: string[]
    memberCount: number
    isJoined: boolean
}

export default function StudyGroupsPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([])
    const [myGroups, setMyGroups] = useState<StudyGroup[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedTopic, setSelectedTopic] = useState("all")
    const [loading, setLoading] = useState(true)
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [createFormData, setCreateFormData] = useState({
        name: "",
        description: "",
        topic: "",
        maxMembers: 10,
        isPrivate: false
    })

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login")
        }
    }, [user, isLoading, router])

    useEffect(() => {
        if (user) {
            loadStudyGroups()
        }
    }, [user])

    const loadStudyGroups = async () => {
        try {
            setLoading(true)
            const res = await fetch("/api/study-groups")

            if (res.ok) {
                const data = await res.json()
                setStudyGroups(data.studyGroups)
                setMyGroups(data.studyGroups.filter((group: StudyGroup) => group.isJoined))
            } else {
                console.error("Failed to load study groups")
            }
        } catch (error) {
            console.error("Error loading study groups:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleJoinGroup = async (groupId: string) => {
        try {
            const res = await fetch(`/api/study-groups/${groupId}/join`, {
                method: "POST"
            })

            if (res.ok) {
                setStudyGroups(prev => prev.map(group =>
                    group.id === groupId
                        ? { ...group, isJoined: true, memberCount: group.memberCount + 1 }
                        : group
                ))

                setMyGroups(prev => {
                    const group = studyGroups.find(g => g.id === groupId)
                    return group ? [...prev, { ...group, isJoined: true }] : prev
                })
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

    const handleLeaveGroup = async (groupId: string) => {
        try {
            const res = await fetch(`/api/study-groups/${groupId}/join`, {
                method: "DELETE"
            })

            if (res.ok) {
                setStudyGroups(prev => prev.map(group =>
                    group.id === groupId
                        ? { ...group, isJoined: false, memberCount: group.memberCount - 1 }
                        : group
                ))

                setMyGroups(prev => prev.filter(group => group.id !== groupId))
                alert("Successfully left the study group!")
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error leaving group:", error)
            alert("Network error. Please try again.")
        }
    }

    const handleCreateGroup = async () => {
        if (!createFormData.name.trim() || !createFormData.description.trim() || !createFormData.topic.trim()) {
            alert("Please fill in all required fields")
            return
        }

        setIsCreating(true)
        try {
            const res = await fetch("/api/study-groups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(createFormData)
            })

            if (res.ok) {
                const result = await res.json()
                const created = result.studyGroup
                // Normalize to list shape
                const transformed: StudyGroup = {
                    id: created.id,
                    name: created.name,
                    description: created.description,
                    topic: created.topic,
                    maxMembers: created.maxMembers,
                    currentMembers: created._count?.members || created.memberCount || 1,
                    isPrivate: created.isPrivate,
                    createdBy: {
                        name: created.members?.find((m: any) => m.role === "owner")?.user?.name || "Unknown",
                        avatar: ""
                    },
                    createdAt: created.createdAt || new Date().toISOString(),
                    nextMeeting: undefined,
                    tags: [],
                    memberCount: created._count?.members || created.memberCount || 1,
                    isJoined: true
                }

                setStudyGroups(prev => [transformed, ...prev])
                setMyGroups(prev => [transformed, ...prev])
                setIsCreateDialogOpen(false)
                setCreateFormData({
                    name: "",
                    description: "",
                    topic: "",
                    maxMembers: 10,
                    isPrivate: false
                })
                alert("Study group created successfully!")
                // Navigate to the newly created group's detail page
                router.push(`/study-groups/${created.id}`)
            } else {
                const errorData = await res.json()
                alert(`Error: ${errorData.error}`)
            }
        } catch (error) {
            console.error("Error creating study group:", error)
            alert("Network error. Please try again.")
        } finally {
            setIsCreating(false)
        }
    }

    const filteredGroups = studyGroups.filter(group => {
        const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            group.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            group.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
        const matchesTopic = selectedTopic === "all" || group.topic === selectedTopic
        return matchesSearch && matchesTopic
    })

    const topics = ["all", ...Array.from(new Set(studyGroups.map(group => group.topic)))]

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (isLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading...</p>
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
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(user?.role === 'admin' ? '/admin' : user?.role === 'educator' ? '/educator' : '/dashboard')}
                            className="gap-2"
                        >
                            <Home className="h-4 w-4" />
                            Return Home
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
                                <h1 className="text-xl font-bold text-foreground">Study Groups</h1>
                                <p className="text-sm text-muted-foreground">Collaborate and learn together</p>
                            </div>
                        </div>
                    </div>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Create Group
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Create Study Group</DialogTitle>
                                <DialogDescription>
                                    Create a new study group to collaborate with other learners.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="group-name">Group Name</Label>
                                    <Input
                                        id="group-name"
                                        value={createFormData.name}
                                        onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                                        placeholder="Enter group name..."
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="group-description">Description</Label>
                                    <Textarea
                                        id="group-description"
                                        value={createFormData.description}
                                        onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                                        placeholder="Describe your study group..."
                                        rows={4}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="group-topic">Topic</Label>
                                        <Input
                                            id="group-topic"
                                            value={createFormData.topic}
                                            onChange={(e) => setCreateFormData({ ...createFormData, topic: e.target.value })}
                                            placeholder="e.g., Python Programming"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="max-members">Max Members</Label>
                                        <Input
                                            id="max-members"
                                            type="number"
                                            min="2"
                                            max="100"
                                            value={createFormData.maxMembers}
                                            onChange={(e) => setCreateFormData({ ...createFormData, maxMembers: parseInt(e.target.value) || 10 })}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="private-group"
                                        checked={createFormData.isPrivate}
                                        onCheckedChange={(checked) => setCreateFormData({ ...createFormData, isPrivate: checked })}
                                    />
                                    <Label htmlFor="private-group">Private Group</Label>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleCreateGroup} disabled={isCreating}>
                                        {isCreating ? "Creating..." : "Create Group"}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </header>

            <div className="container mx-auto px-6 py-8">
                <Tabs defaultValue="discover" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="discover">Discover Groups</TabsTrigger>
                        <TabsTrigger value="my-groups">My Groups</TabsTrigger>
                        <TabsTrigger value="meetings">Upcoming Meetings</TabsTrigger>
                    </TabsList>

                    <TabsContent value="discover" className="space-y-6">
                        {/* Search and Filters */}
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                            <Input
                                                placeholder="Search study groups..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <select
                                            value={selectedTopic}
                                            onChange={(e) => setSelectedTopic(e.target.value)}
                                            className="px-3 py-2 border border-input rounded-md text-sm"
                                        >
                                            {topics.map(topic => (
                                                <option key={topic} value={topic}>
                                                    {topic === "all" ? "All Topics" : topic}
                                                </option>
                                            ))}
                                        </select>
                                        <Button variant="outline" size="sm">
                                            <Filter className="h-4 w-4 mr-2" />
                                            Filters
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Study Groups Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {loading ? (
                                Array.from({ length: 6 }).map((_, index) => (
                                    <Card key={index} className="animate-pulse">
                                        <CardHeader>
                                            <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                                            <div className="h-3 bg-gray-200 rounded w-full"></div>
                                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                <div className="h-3 bg-gray-200 rounded"></div>
                                                <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            ) : filteredGroups.length > 0 ? (
                                filteredGroups.map((group) => (
                                    <Card key={group.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push(`/study-groups/${group.id}`)}>
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <CardTitle className="text-lg flex items-center gap-2">
                                                        {group.name}
                                                        {group.isPrivate && <Lock className="h-4 w-4 text-muted-foreground" />}
                                                    </CardTitle>
                                                    <CardDescription className="mt-2">
                                                        {group.description}
                                                    </CardDescription>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 mt-4">
                                                <Badge variant="outline">{group.topic}</Badge>
                                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Users className="h-4 w-4" />
                                                    {group.memberCount}/{group.maxMembers}
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-4">
                                            <div className="flex flex-wrap gap-1">
                                                {group.tags.slice(0, 3).map((tag) => (
                                                    <Badge key={tag} variant="secondary" className="text-xs">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>

                                            {group.nextMeeting && (
                                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Calendar className="h-4 w-4 text-blue-600" />
                                                        <span className="text-sm font-medium text-blue-800">Next Meeting</span>
                                                    </div>
                                                    <p className="text-sm text-blue-700">{group.nextMeeting.title}</p>
                                                    <p className="text-xs text-blue-600">
                                                        {formatDate(group.nextMeeting.scheduledFor)} • {group.nextMeeting.duration}min
                                                    </p>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <span>Created by {group.createdBy.name}</span>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant={group.isJoined ? "outline" : "default"}
                                                    onClick={() => group.isJoined ? handleLeaveGroup(group.id) : handleJoinGroup(group.id)}
                                                >
                                                    {group.isJoined ? (
                                                        <>
                                                            <Users className="h-4 w-4 mr-2" />
                                                            Joined
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserPlus className="h-4 w-4 mr-2" />
                                                            Join
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            ) : (
                                <div className="col-span-full text-center py-12">
                                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-medium mb-2">No study groups found</h3>
                                    <p className="text-muted-foreground mb-4">
                                        Try adjusting your search terms or create a new study group.
                                    </p>
                                    <Button>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Study Group
                                    </Button>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="my-groups" className="space-y-6">
                        {myGroups.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {myGroups.map((group) => (
                                    <Card key={group.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push(`/study-groups/${group.id}`)}>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                {group.name}
                                                {group.isPrivate && <Lock className="h-4 w-4 text-muted-foreground" />}
                                            </CardTitle>
                                            <CardDescription>{group.description}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline">{group.topic}</Badge>
                                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Users className="h-4 w-4" />
                                                    {group.memberCount}/{group.maxMembers} members
                                                </div>
                                            </div>

                                            {group.nextMeeting && (
                                                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Calendar className="h-4 w-4 text-green-600" />
                                                        <span className="text-sm font-medium text-green-800">Next Meeting</span>
                                                    </div>
                                                    <p className="text-sm text-green-700">{group.nextMeeting.title}</p>
                                                    <p className="text-xs text-green-600">
                                                        {formatDate(group.nextMeeting.scheduledFor)} • {group.nextMeeting.duration}min
                                                    </p>
                                                </div>
                                            )}

                                            <div className="flex gap-2">
                                                <Button size="sm" className="flex-1">
                                                    <MessageSquare className="h-4 w-4 mr-2" />
                                                    Open Chat
                                                </Button>
                                                <Button size="sm" variant="outline">
                                                    <Settings className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-medium mb-2">No groups joined yet</h3>
                                    <p className="text-muted-foreground mb-4">
                                        Join study groups to collaborate with other learners.
                                    </p>
                                    <Button onClick={() => router.push("/study-groups")}>
                                        Browse Groups
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="meetings" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Upcoming Meetings
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {myGroups
                                        .filter(group => group.nextMeeting)
                                        .map((group) => (
                                            <div key={group.id} className="flex items-center gap-4 p-4 rounded-lg border">
                                                <div className="flex-shrink-0">
                                                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                                        <Video className="h-6 w-6 text-primary" />
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium">{group.nextMeeting?.title}</h4>
                                                    <p className="text-sm text-muted-foreground">{group.name}</p>
                                                    <div className="flex items-center gap-4 mt-1">
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Calendar className="h-3 w-3" />
                                                            {formatDate(group.nextMeeting?.scheduledFor || "")}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Clock className="h-3 w-3" />
                                                            {group.nextMeeting?.duration} minutes
                                                        </div>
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
                                        ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

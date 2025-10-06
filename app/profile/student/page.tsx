"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Award,
    BookOpen,
    Target,
    Trophy,
    Settings,
    Edit,
    Save,
    X,
    Plus,
    Star,
    Clock,
    TrendingUp,
    Users,
    MessageSquare,
    Github,
    Linkedin,
    Globe
} from "lucide-react"

interface StudentProfile {
    id: string
    userId: string
    bio: string
    interests: string[]
    skillLevel: string
    learningGoals: string[]
    preferredTopics: string[]
    studySchedule: string
    timezone: string
    profileImage: string
    linkedInUrl: string
    githubUrl: string
    portfolioUrl: string
    createdAt: string
    updatedAt: string
}

interface LearningGoal {
    id: string
    title: string
    description: string
    targetDate: string
    progress: number
    status: string
    category: string
    priority: string
    createdAt: string
}

interface Achievement {
    id: string
    name: string
    description: string
    icon: string
    category: string
    points: number
    earnedAt: string
}

export default function StudentProfilePage() {
    const { user, updateProfile } = useAuth()
    const router = useRouter()
    const [profile, setProfile] = useState<StudentProfile | null>(null)
    const [goals, setGoals] = useState<LearningGoal[]>([])
    const [achievements, setAchievements] = useState<Achievement[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [isEditingGoals, setIsEditingGoals] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        bio: "",
        interests: [] as string[],
        skillLevel: "beginner",
        learningGoals: [] as string[],
        preferredTopics: [] as string[],
        studySchedule: "",
        timezone: "Africa/Harare",
        linkedInUrl: "",
        githubUrl: "",
        portfolioUrl: ""
    })

    const [newGoal, setNewGoal] = useState({
        title: "",
        description: "",
        targetDate: "",
        category: "skill",
        priority: "medium"
    })

    useEffect(() => {
        if (!user) {
            router.push("/login")
            return
        }
        loadProfileData()
    }, [user, router])

    const loadProfileData = async () => {
        try {
            setLoading(true)

            // Mock data for development
            const mockProfile: StudentProfile = {
                id: "1",
                userId: user?.id || "",
                bio: "Passionate about technology and eager to learn new programming languages. Currently focusing on Python and web development.",
                interests: ["programming", "web-development", "data-science", "machine-learning"],
                skillLevel: "intermediate",
                learningGoals: ["Complete Python course", "Build a web application", "Learn React"],
                preferredTopics: ["programming", "web-development", "data-science"],
                studySchedule: "Evenings and weekends",
                timezone: "Africa/Harare",
                profileImage: "/placeholder-user.jpg",
                linkedInUrl: "https://linkedin.com/in/student",
                githubUrl: "https://github.com/student",
                portfolioUrl: "https://student-portfolio.com",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }

            const mockGoals: LearningGoal[] = [
                {
                    id: "1",
                    title: "Complete Python Programming Course",
                    description: "Finish the Python Programming Fundamentals course",
                    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                    progress: 65,
                    status: "active",
                    category: "course",
                    priority: "high",
                    createdAt: new Date().toISOString()
                },
                {
                    id: "2",
                    title: "Build a Portfolio Website",
                    description: "Create a personal portfolio website using React",
                    targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
                    progress: 25,
                    status: "active",
                    category: "project",
                    priority: "medium",
                    createdAt: new Date().toISOString()
                }
            ]

            const mockAchievements: Achievement[] = [
                {
                    id: "1",
                    name: "First Steps",
                    description: "Completed your first course module",
                    icon: "🎯",
                    category: "learning",
                    points: 10,
                    earnedAt: new Date().toISOString()
                },
                {
                    id: "2",
                    name: "Consistent Learner",
                    description: "Studied for 7 consecutive days",
                    icon: "🔥",
                    category: "participation",
                    points: 25,
                    earnedAt: new Date().toISOString()
                },
                {
                    id: "3",
                    name: "Course Master",
                    description: "Completed your first full course",
                    icon: "🏆",
                    category: "milestone",
                    points: 50,
                    earnedAt: new Date().toISOString()
                }
            ]

            setProfile(mockProfile)
            setGoals(mockGoals)
            setAchievements(mockAchievements)

            // Initialize form data
            setFormData({
                bio: mockProfile.bio,
                interests: mockProfile.interests,
                skillLevel: mockProfile.skillLevel,
                learningGoals: mockProfile.learningGoals,
                preferredTopics: mockProfile.preferredTopics,
                studySchedule: mockProfile.studySchedule,
                timezone: mockProfile.timezone,
                linkedInUrl: mockProfile.linkedInUrl,
                githubUrl: mockProfile.githubUrl,
                portfolioUrl: mockProfile.portfolioUrl
            })
        } catch (error) {
            console.error("Error loading profile data:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveProfile = async () => {
        try {
            // In a real app, this would make an API call
            console.log("Saving profile:", formData)
            setIsEditing(false)
            // Show success message
        } catch (error) {
            console.error("Error saving profile:", error)
        }
    }

    const handleAddGoal = async () => {
        if (!newGoal.title.trim()) return

        try {
            const goal: LearningGoal = {
                id: Date.now().toString(),
                title: newGoal.title,
                description: newGoal.description,
                targetDate: newGoal.targetDate,
                progress: 0,
                status: "active",
                category: newGoal.category,
                priority: newGoal.priority,
                createdAt: new Date().toISOString()
            }

            setGoals(prev => [...prev, goal])
            setNewGoal({
                title: "",
                description: "",
                targetDate: "",
                category: "skill",
                priority: "medium"
            })
            setIsEditingGoals(false)
        } catch (error) {
            console.error("Error adding goal:", error)
        }
    }

    const getSkillLevelColor = (level: string) => {
        switch (level) {
            case "beginner": return "bg-green-100 text-green-800"
            case "intermediate": return "bg-yellow-100 text-yellow-800"
            case "advanced": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "high": return "bg-red-100 text-red-800"
            case "medium": return "bg-yellow-100 text-yellow-800"
            case "low": return "bg-green-100 text-green-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading profile...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border bg-card">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" onClick={() => router.push("/")}>
                                ← Back to Dashboard
                            </Button>
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm border">
                                    <img
                                        src="/zimbabwe-coat-of-arms.jpg"
                                        alt="Zimbabwe Coat of Arms"
                                        className="h-10 w-10 object-contain"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold">Student Profile</h1>
                                    <p className="text-muted-foreground">Manage your learning journey</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                                <Edit className="h-4 w-4 mr-2" />
                                {isEditing ? "Cancel" : "Edit Profile"}
                            </Button>
                            {isEditing && (
                                <Button onClick={handleSaveProfile}>
                                    <Save className="h-4 w-4 mr-2" />
                                    Save Changes
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Profile Overview */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-8">
                            <CardHeader className="text-center">
                                <Avatar className="w-24 h-24 mx-auto mb-4">
                                    <AvatarImage src={profile?.profileImage || "/placeholder-user.jpg"} />
                                    <AvatarFallback className="text-2xl">
                                        {user.name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <CardTitle className="text-xl">{user.name}</CardTitle>
                                <CardDescription>{user.email}</CardDescription>
                                <Badge className="bg-blue-100 text-blue-800 mt-2">
                                    <User className="w-3 h-3 mr-1" />
                                    Student
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Award className="w-4 h-4" />
                                    <span>Skill Level: </span>
                                    <Badge className={getSkillLevelColor(profile?.skillLevel || "beginner")}>
                                        {profile?.skillLevel || "beginner"}
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span>Joined {formatDate(user.createdAt)}</span>
                                </div>

                                {profile?.linkedInUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Linkedin className="w-4 h-4 text-blue-600" />
                                        <a href={profile.linkedInUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                            LinkedIn Profile
                                        </a>
                                    </div>
                                )}

                                {profile?.githubUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Github className="w-4 h-4 text-gray-600" />
                                        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">
                                            GitHub Profile
                                        </a>
                                    </div>
                                )}

                                {profile?.portfolioUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Globe className="w-4 h-4 text-green-600" />
                                        <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">
                                            Portfolio Website
                                        </a>
                                    </div>
                                )}

                                <div className="pt-4 border-t">
                                    <h4 className="font-medium mb-2">Quick Stats</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-primary">3</div>
                                            <div className="text-muted-foreground">Courses</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-primary">12</div>
                                            <div className="text-muted-foreground">Achievements</div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <Tabs defaultValue="overview" className="space-y-6">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="goals">Learning Goals</TabsTrigger>
                                <TabsTrigger value="achievements">Achievements</TabsTrigger>
                                <TabsTrigger value="settings">Settings</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="space-y-6">
                                {/* Bio Section */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <User className="h-5 w-5" />
                                            About Me
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {isEditing ? (
                                            <Textarea
                                                value={formData.bio}
                                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                                placeholder="Tell us about yourself..."
                                                rows={4}
                                            />
                                        ) : (
                                            <p className="text-muted-foreground">
                                                {profile?.bio || "No bio available. Click 'Edit Profile' to add one."}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Interests */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Interests & Topics</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <Label>Interests (comma-separated)</Label>
                                                <Input
                                                    value={formData.interests.join(", ")}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        interests: e.target.value.split(",").map(i => i.trim()).filter(Boolean)
                                                    })}
                                                    placeholder="programming, web-development, data-science"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap gap-2">
                                                {profile?.interests.map((interest, index) => (
                                                    <Badge key={index} variant="secondary">
                                                        {interest}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Study Schedule */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Clock className="h-5 w-5" />
                                            Study Schedule
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <Label>Study Schedule</Label>
                                                <Input
                                                    value={formData.studySchedule}
                                                    onChange={(e) => setFormData({ ...formData, studySchedule: e.target.value })}
                                                    placeholder="e.g., Evenings and weekends"
                                                />
                                            </div>
                                        ) : (
                                            <p className="text-muted-foreground">
                                                {profile?.studySchedule || "No study schedule set."}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="goals" className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Learning Goals</h3>
                                    <Button onClick={() => setIsEditingGoals(true)}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Goal
                                    </Button>
                                </div>

                                {isEditingGoals && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Add New Learning Goal</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <Label htmlFor="goal-title">Goal Title</Label>
                                                <Input
                                                    id="goal-title"
                                                    value={newGoal.title}
                                                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                                                    placeholder="e.g., Learn React Framework"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="goal-description">Description</Label>
                                                <Textarea
                                                    id="goal-description"
                                                    value={newGoal.description}
                                                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                                                    placeholder="Describe your learning goal..."
                                                    rows={3}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="goal-category">Category</Label>
                                                    <Select value={newGoal.category} onValueChange={(value) => setNewGoal({ ...newGoal, category: value })}>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="skill">Skill</SelectItem>
                                                            <SelectItem value="course">Course</SelectItem>
                                                            <SelectItem value="project">Project</SelectItem>
                                                            <SelectItem value="certification">Certification</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div>
                                                    <Label htmlFor="goal-priority">Priority</Label>
                                                    <Select value={newGoal.priority} onValueChange={(value) => setNewGoal({ ...newGoal, priority: value })}>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="low">Low</SelectItem>
                                                            <SelectItem value="medium">Medium</SelectItem>
                                                            <SelectItem value="high">High</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor="goal-date">Target Date</Label>
                                                <Input
                                                    id="goal-date"
                                                    type="date"
                                                    value={newGoal.targetDate}
                                                    onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <Button onClick={handleAddGoal}>
                                                    <Save className="h-4 w-4 mr-2" />
                                                    Add Goal
                                                </Button>
                                                <Button variant="outline" onClick={() => setIsEditingGoals(false)}>
                                                    <X className="h-4 w-4 mr-2" />
                                                    Cancel
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                <div className="grid gap-4">
                                    {goals.map((goal) => (
                                        <Card key={goal.id}>
                                            <CardHeader>
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                                                        <CardDescription>{goal.description}</CardDescription>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Badge className={getPriorityColor(goal.priority)}>
                                                            {goal.priority}
                                                        </Badge>
                                                        <Badge variant="outline">
                                                            {goal.category}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <Progress value={goal.progress} className="mt-3" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <div className="text-muted-foreground">Progress</div>
                                                        <div className="font-medium">{goal.progress}%</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Target Date</div>
                                                        <div className="font-medium">{formatDate(goal.targetDate)}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Status</div>
                                                        <div className="font-medium capitalize">{goal.status}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Created</div>
                                                        <div className="font-medium">{formatDate(goal.createdAt)}</div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent value="achievements" className="space-y-6">
                                <h3 className="text-lg font-semibold">Achievements & Badges</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {achievements.map((achievement) => (
                                        <Card key={achievement.id} className="text-center">
                                            <CardHeader>
                                                <div className="text-4xl mb-2">{achievement.icon}</div>
                                                <CardTitle className="text-lg">{achievement.name}</CardTitle>
                                                <CardDescription>{achievement.description}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="flex items-center justify-center gap-2 mb-2">
                                                    <Star className="h-4 w-4 text-yellow-500" />
                                                    <span className="font-medium">{achievement.points} points</span>
                                                </div>
                                                <Badge variant="outline" className="capitalize">
                                                    {achievement.category}
                                                </Badge>
                                                <div className="text-xs text-muted-foreground mt-2">
                                                    Earned {formatDate(achievement.earnedAt)}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent value="settings" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Settings className="h-5 w-5" />
                                            Profile Settings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label htmlFor="timezone">Timezone</Label>
                                                <Select value={formData.timezone} onValueChange={(value) => setFormData({ ...formData, timezone: value })}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Africa/Harare">Africa/Harare</SelectItem>
                                                        <SelectItem value="Africa/Johannesburg">Africa/Johannesburg</SelectItem>
                                                        <SelectItem value="UTC">UTC</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label htmlFor="skill-level">Skill Level</Label>
                                                <Select value={formData.skillLevel} onValueChange={(value) => setFormData({ ...formData, skillLevel: value })}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="beginner">Beginner</SelectItem>
                                                        <SelectItem value="intermediate">Intermediate</SelectItem>
                                                        <SelectItem value="advanced">Advanced</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="linkedin">LinkedIn URL</Label>
                                            <Input
                                                id="linkedin"
                                                value={formData.linkedInUrl}
                                                onChange={(e) => setFormData({ ...formData, linkedInUrl: e.target.value })}
                                                placeholder="https://linkedin.com/in/yourprofile"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="github">GitHub URL</Label>
                                            <Input
                                                id="github"
                                                value={formData.githubUrl}
                                                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                                                placeholder="https://github.com/yourusername"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="portfolio">Portfolio URL</Label>
                                            <Input
                                                id="portfolio"
                                                value={formData.portfolioUrl}
                                                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                                                placeholder="https://yourportfolio.com"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    )
}
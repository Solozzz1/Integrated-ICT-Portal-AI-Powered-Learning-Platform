"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    BookOpen,
    Clock,
    Trophy,
    Target,
    TrendingUp,
    Calendar,
    Award,
    Star,
    CheckCircle,
    Play,
    BarChart3,
    PieChart
} from "lucide-react"

interface LearningProgress {
    id: string
    courseId: string
    courseTitle: string
    progress: number
    timeSpent: number
    lastAccessed: string
    completedAt?: string
    modulesCompleted: number
    totalModules: number
    currentModule: string
    nextModule?: string
    achievements: string[]
    notes: string
}

interface LearningGoal {
    id: string
    title: string
    description: string
    targetDate: string
    progress: number
    status: "active" | "completed" | "paused" | "cancelled"
    category: "skill" | "course" | "project" | "certification"
    priority: "low" | "medium" | "high"
    createdAt: string
    completedAt?: string
}

interface Achievement {
    id: string
    name: string
    description: string
    icon: string
    category: string
    points: number
    earnedAt: string
    progress?: number
    maxProgress?: number
}

export default function ProgressTracker() {
    const [progress, setProgress] = useState<LearningProgress[]>([])
    const [goals, setGoals] = useState<LearningGoal[]>([])
    const [achievements, setAchievements] = useState<Achievement[]>([])
    const [loading, setLoading] = useState(true)
    const [timeframe, setTimeframe] = useState("week")

    useEffect(() => {
        loadProgressData()
    }, [])

    const loadProgressData = async () => {
        try {
            setLoading(true)

            // Mock data definitions
            const mockGoals: LearningGoal[] = [
                {
                    id: "1",
                    title: "Complete Python Programming Course",
                    description: "Finish the Python Programming Fundamentals course by end of month",
                    targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                    progress: 65,
                    status: "active",
                    category: "course",
                    priority: "high",
                    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "2",
                    title: "Build a Web Application",
                    description: "Create a full-stack web application using React and Node.js",
                    targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
                    progress: 25,
                    status: "active",
                    category: "project",
                    priority: "medium",
                    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "3",
                    title: "Get AWS Certification",
                    description: "Complete AWS Cloud Practitioner certification",
                    targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
                    progress: 0,
                    status: "active",
                    category: "certification",
                    priority: "low",
                    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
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
                    earnedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "2",
                    name: "Consistent Learner",
                    description: "Studied for 7 consecutive days",
                    icon: "🔥",
                    category: "participation",
                    points: 25,
                    earnedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "3",
                    name: "Course Master",
                    description: "Completed your first full course",
                    icon: "🏆",
                    category: "milestone",
                    points: 50,
                    earnedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "4",
                    name: "Data Analysis Expert",
                    description: "Achieved 100% score in Data Science course",
                    icon: "⭐",
                    category: "special",
                    points: 100,
                    earnedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: "5",
                    name: "Study Group Leader",
                    description: "Lead 5 study group sessions",
                    icon: "👥",
                    category: "participation",
                    points: 30,
                    progress: 3,
                    maxProgress: 5,
                    earnedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
                }
            ]

            // Fetch real learning progress from API
            const progressRes = await fetch('/api/dashboard/learning-progress')

            if (progressRes.ok) {
                const progressData = await progressRes.json()

                // Transform API data to match LearningProgress interface
                const transformedProgress = progressData.map((item: any) => ({
                    id: item.id,
                    courseId: item.resourceId,
                    courseTitle: item.course,
                    progress: item.percentage,
                    timeSpent: 0, // Not provided by API, can be added later
                    lastAccessed: item.lastAccessed,
                    completedAt: item.percentage === 100 ? item.lastAccessed : undefined,
                    modulesCompleted: Math.floor((item.percentage / 100) * 10),
                    totalModules: 10, // Default value, can be updated
                    currentModule: `Module ${Math.floor((item.percentage / 100) * 10) + 1}`,
                    nextModule: item.percentage < 100 ? `Module ${Math.floor((item.percentage / 100) * 10) + 2}` : undefined,
                    achievements: [],
                    notes: `${item.difficulty} level - ${item.duration}`
                }))

                setProgress(transformedProgress)
            } else {
                // Fallback to mock data if API fails
                const mockProgress: LearningProgress[] = [
                {
                    id: "1",
                    courseId: "python-fundamentals",
                    courseTitle: "Python Programming Fundamentals",
                    progress: 65,
                    timeSpent: 420, // minutes
                    lastAccessed: new Date().toISOString(),
                    modulesCompleted: 4,
                    totalModules: 6,
                    currentModule: "Control Structures",
                    nextModule: "Functions and Modules",
                    achievements: ["First Module", "Consistent Learner"],
                    notes: "Great progress on understanding Python basics!"
                },
                {
                    id: "2",
                    courseId: "web-development",
                    courseTitle: "Web Development Bootcamp",
                    progress: 30,
                    timeSpent: 180,
                    lastAccessed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                    modulesCompleted: 2,
                    totalModules: 8,
                    currentModule: "HTML & CSS Basics",
                    nextModule: "JavaScript Fundamentals",
                    achievements: ["First Module"],
                    notes: "Learning HTML structure and CSS styling"
                },
                {
                    id: "3",
                    courseId: "data-science",
                    courseTitle: "Data Science with Python",
                    progress: 100,
                    timeSpent: 600,
                    lastAccessed: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                    completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                    modulesCompleted: 5,
                    totalModules: 5,
                    currentModule: "Final Project",
                    achievements: ["Course Completion", "Data Analysis Expert", "Perfect Score"],
                    notes: "Completed with excellent understanding of data analysis concepts"
                }
            ]

                setProgress(mockProgress)
            }

            // Goals and achievements still use mock data until API endpoints are created
            setGoals(mockGoals)
            setAchievements(mockAchievements)
        } catch (error) {
            console.error("Error loading progress data:", error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "active": return "bg-blue-100 text-blue-800"
            case "completed": return "bg-green-100 text-green-800"
            case "paused": return "bg-yellow-100 text-yellow-800"
            case "cancelled": return "bg-red-100 text-red-800"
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

    const formatTimeSpent = (minutes: number) => {
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const totalTimeSpent = progress.reduce((sum, p) => sum + p.timeSpent, 0)
    const completedCourses = progress.filter(p => p.progress === 100).length
    const activeCourses = progress.filter(p => p.progress > 0 && p.progress < 100).length
    const totalPoints = achievements.reduce((sum, a) => sum + a.points, 0)

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <BarChart3 className="h-6 w-6 text-primary" />
                    <div>
                        <h2 className="text-2xl font-bold">Learning Progress</h2>
                        <p className="text-muted-foreground">Track your learning journey and achievements</p>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Time</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatTimeSpent(totalTimeSpent)}</div>
                        <p className="text-xs text-muted-foreground">Time spent learning</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Courses Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedCourses}</div>
                        <p className="text-xs text-muted-foreground">Full courses finished</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeCourses}</div>
                        <p className="text-xs text-muted-foreground">Currently learning</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Achievement Points</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPoints}</div>
                        <p className="text-xs text-muted-foreground">Total points earned</p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="progress" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="progress">Learning Progress</TabsTrigger>
                    <TabsTrigger value="goals">Learning Goals</TabsTrigger>
                    <TabsTrigger value="achievements">Achievements</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="progress" className="space-y-4">
                    <div className="grid gap-4">
                        {progress.map((course) => (
                            <Card key={course.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="text-lg">{course.courseTitle}</CardTitle>
                                            <CardDescription className="mt-1">
                                                {course.modulesCompleted} of {course.totalModules} modules completed
                                            </CardDescription>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold">{course.progress}%</div>
                                            <div className="text-sm text-muted-foreground">Complete</div>
                                        </div>
                                    </div>
                                    <Progress value={course.progress} className="mt-3" />
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Clock className="h-4 w-4" />
                                                Time Spent
                                            </div>
                                            <div className="font-medium">{formatTimeSpent(course.timeSpent)}</div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <BookOpen className="h-4 w-4" />
                                                Current Module
                                            </div>
                                            <div className="font-medium">{course.currentModule}</div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                Last Accessed
                                            </div>
                                            <div className="font-medium">{formatDate(course.lastAccessed)}</div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Award className="h-4 w-4" />
                                                Achievements
                                            </div>
                                            <div className="font-medium">{course.achievements.length}</div>
                                        </div>
                                    </div>

                                    {course.achievements.length > 0 && (
                                        <div className="mt-4">
                                            <div className="flex flex-wrap gap-2">
                                                {course.achievements.map((achievement, index) => (
                                                    <Badge key={index} variant="secondary" className="text-xs">
                                                        {achievement}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {course.notes && (
                                        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                            <p className="text-sm text-blue-800">{course.notes}</p>
                                        </div>
                                    )}

                                    <div className="flex gap-2 mt-4">
                                        <Button size="sm">
                                            <Play className="h-4 w-4 mr-2" />
                                            Continue Learning
                                        </Button>
                                        {course.nextModule && (
                                            <Button variant="outline" size="sm">
                                                Next: {course.nextModule}
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="goals" className="space-y-4">
                    <div className="grid gap-4">
                        {goals.map((goal) => (
                            <Card key={goal.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="text-lg">{goal.title}</CardTitle>
                                            <CardDescription className="mt-1">{goal.description}</CardDescription>
                                        </div>
                                        <div className="flex gap-2">
                                            <Badge className={getStatusColor(goal.status)}>
                                                {goal.status}
                                            </Badge>
                                            <Badge variant="outline" className={getPriorityColor(goal.priority)}>
                                                {goal.priority}
                                            </Badge>
                                        </div>
                                    </div>
                                    <Progress value={goal.progress} className="mt-3" />
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <div className="text-muted-foreground">Target Date</div>
                                            <div className="font-medium">{formatDate(goal.targetDate)}</div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">Category</div>
                                            <div className="font-medium capitalize">{goal.category}</div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">Progress</div>
                                            <div className="font-medium">{goal.progress}%</div>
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

                <TabsContent value="achievements" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {achievements.map((achievement) => (
                            <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                                <CardHeader className="text-center">
                                    <div className="text-4xl mb-2">{achievement.icon}</div>
                                    <CardTitle className="text-lg">{achievement.name}</CardTitle>
                                    <CardDescription>{achievement.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="text-center">
                                    <div className="flex items-center justify-center gap-2 mb-2">
                                        <Star className="h-4 w-4 text-yellow-500" />
                                        <span className="font-medium">{achievement.points} points</span>
                                    </div>
                                    <Badge variant="outline" className="capitalize">
                                        {achievement.category}
                                    </Badge>
                                    {achievement.progress && achievement.maxProgress && (
                                        <div className="mt-3">
                                            <div className="flex justify-between text-sm text-muted-foreground mb-1">
                                                <span>Progress</span>
                                                <span>{achievement.progress}/{achievement.maxProgress}</span>
                                            </div>
                                            <Progress
                                                value={(achievement.progress / achievement.maxProgress) * 100}
                                                className="h-2"
                                            />
                                        </div>
                                    )}
                                    <div className="text-xs text-muted-foreground mt-2">
                                        Earned {formatDate(achievement.earnedAt)}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="analytics" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="h-5 w-5" />
                                    Learning Streak
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-4xl font-bold text-primary mb-2">7</div>
                                    <p className="text-muted-foreground">Days in a row</p>
                                    <div className="mt-4">
                                        <Badge className="bg-green-100 text-green-800">
                                            🔥 On Fire!
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <PieChart className="h-5 w-5" />
                                    Learning Distribution
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Programming</span>
                                        <span className="text-sm font-medium">65%</span>
                                    </div>
                                    <Progress value={65} className="h-2" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Web Development</span>
                                        <span className="text-sm font-medium">30%</span>
                                    </div>
                                    <Progress value={30} className="h-2" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Data Science</span>
                                        <span className="text-sm font-medium">100%</span>
                                    </div>
                                    <Progress value={100} className="h-2" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}

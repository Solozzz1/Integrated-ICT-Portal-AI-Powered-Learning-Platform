"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MessageSquare, Search, Plus, ThumbsUp, MessageCircle, Eye, Video, Pin, Clock, User, Send } from "lucide-react"
import { ZoomMeetingDialog } from "@/components/forum/zoom-meeting-dialog"

interface ForumPost {
  id: string
  title: string
  content: string
  author: string
  authorRole: string
  category: string
  createdAt: string
  replies: number
  views: number
  likes: number
  isPinned: boolean
  hasZoomMeeting: boolean
  zoomMeetingId?: string
  zoomMeetingTime?: string
  tags: string[]
}

interface Reply {
  id: string
  postId: string
  content: string
  author: string
  authorRole: string
  createdAt: string
  likes: number
}

const mockPosts: ForumPost[] = [
  {
    id: "1",
    title: "Welcome to the Zimbabwe ICT Portal Discussion Forum",
    content:
      "This is our community space for discussing ICT topics, sharing knowledge, and connecting with fellow learners. Feel free to ask questions, share insights, and participate in discussions.",
    author: "System Administrator",
    authorRole: "admin",
    category: "announcements",
    createdAt: "2024-01-15T10:00:00Z",
    replies: 12,
    views: 245,
    likes: 18,
    isPinned: true,
    hasZoomMeeting: false,
    tags: ["welcome", "community", "guidelines"],
  },
  {
    id: "2",
    title: "Python Programming Study Group - Weekly Sessions",
    content:
      "Join our weekly Python programming study group! We meet every Wednesday at 7 PM via Zoom to discuss concepts, work through exercises, and help each other learn.",
    author: "John Educator",
    authorRole: "educator",
    category: "study-groups",
    createdAt: "2024-01-14T15:30:00Z",
    replies: 8,
    views: 156,
    likes: 15,
    isPinned: false,
    hasZoomMeeting: true,
    zoomMeetingId: "123-456-789",
    zoomMeetingTime: "2024-01-17T19:00:00Z",
    tags: ["python", "programming", "study group", "weekly"],
  },
  {
    id: "3",
    title: "Digital Literacy Workshop - Registration Open",
    content:
      "We're hosting a comprehensive digital literacy workshop next month. Topics include computer basics, internet safety, and digital communication. Register now!",
    author: "Training Coordinator",
    authorRole: "educator",
    category: "workshops",
    createdAt: "2024-01-13T09:15:00Z",
    replies: 23,
    views: 342,
    likes: 28,
    isPinned: true,
    hasZoomMeeting: true,
    zoomMeetingId: "987-654-321",
    zoomMeetingTime: "2024-02-01T14:00:00Z",
    tags: ["digital literacy", "workshop", "registration", "basics"],
  },
  {
    id: "4",
    title: "Help with HTML/CSS Layout Issues",
    content:
      "I'm having trouble with CSS flexbox layouts. Can someone help me understand how to center elements properly? I've tried various approaches but nothing seems to work.",
    author: "Jane Student",
    authorRole: "student",
    category: "help",
    createdAt: "2024-01-12T16:45:00Z",
    replies: 6,
    views: 89,
    likes: 4,
    isPinned: false,
    hasZoomMeeting: false,
    tags: ["html", "css", "flexbox", "help"],
  },
  {
    id: "5",
    title: "Cybersecurity Best Practices Discussion",
    content:
      "Let's discuss cybersecurity best practices for individuals and organizations. What are the most important security measures everyone should implement?",
    author: "Security Expert",
    authorRole: "educator",
    category: "discussions",
    createdAt: "2024-01-11T11:20:00Z",
    replies: 15,
    views: 198,
    likes: 22,
    isPinned: false,
    hasZoomMeeting: false,
    tags: ["cybersecurity", "best practices", "security", "discussion"],
  },
]

const mockReplies: Reply[] = [
  {
    id: "1",
    postId: "4",
    content:
      "For centering with flexbox, try using 'justify-content: center' for horizontal centering and 'align-items: center' for vertical centering on the parent container.",
    author: "Web Dev Mentor",
    authorRole: "educator",
    createdAt: "2024-01-12T17:30:00Z",
    likes: 3,
  },
  {
    id: "2",
    postId: "4",
    content:
      "Also make sure your parent container has 'display: flex' set. Here's a complete example: .container { display: flex; justify-content: center; align-items: center; height: 100vh; }",
    author: "CSS Helper",
    authorRole: "student",
    createdAt: "2024-01-12T18:15:00Z",
    likes: 5,
  },
]

export default function ForumPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredPosts, setFilteredPosts] = useState(mockPosts)
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null)
  const [newPostTitle, setNewPostTitle] = useState("")
  const [newPostContent, setNewPostContent] = useState("")
  const [newPostCategory, setNewPostCategory] = useState("")
  const [newReply, setNewReply] = useState("")

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    let filtered = mockPosts

    if (searchTerm) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((post) => post.category === selectedCategory)
    }

    // Sort pinned posts first
    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    setFilteredPosts(filtered)
  }, [searchTerm, selectedCategory])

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

  const categories = ["all", "announcements", "discussions", "help", "study-groups", "workshops"]

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "announcements":
        return "bg-blue-100 text-blue-800"
      case "discussions":
        return "bg-green-100 text-green-800"
      case "help":
        return "bg-orange-100 text-orange-800"
      case "study-groups":
        return "bg-purple-100 text-purple-800"
      case "workshops":
        return "bg-pink-100 text-pink-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800"
      case "educator":
        return "bg-blue-100 text-blue-800"
      case "student":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleCreatePost = () => {
    // In a real app, this would create a new post
    console.log("Creating post:", { newPostTitle, newPostContent, newPostCategory })
    setNewPostTitle("")
    setNewPostContent("")
    setNewPostCategory("")
  }

  const handleReply = () => {
    // In a real app, this would create a new reply
    console.log("Creating reply:", { postId: selectedPost?.id, content: newReply })
    setNewReply("")
  }

  const joinZoomMeeting = (meetingId: string) => {
    // In a real app, this would integrate with Zoom API
    window.open(`https://zoom.us/j/${meetingId}`, "_blank")
  }

  const handleZoomMeetingCreated = (postId: string, meetingData: any) => {
    // Update the post with Zoom meeting information
    setFilteredPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              hasZoomMeeting: true,
              zoomMeetingId: meetingData.meetingId,
              zoomMeetingTime: meetingData.startTime,
            }
          : post,
      ),
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/")}>
              ← Back to Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Discussion Forum</h1>
              <p className="text-xs text-muted-foreground">Connect, learn, and share knowledge</p>
            </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Post</DialogTitle>
                <DialogDescription>
                  Share your thoughts, ask questions, or start a discussion with the community.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter post title..."
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newPostCategory} onValueChange={setNewPostCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discussions">Discussions</SelectItem>
                      <SelectItem value="help">Help & Support</SelectItem>
                      <SelectItem value="study-groups">Study Groups</SelectItem>
                      <SelectItem value="workshops">Workshops</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    placeholder="Write your post content..."
                    rows={6}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                  />
                </div>
                <Button onClick={handleCreatePost} className="w-full">
                  Create Post
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="p-6">
        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search discussions, topics, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="text-xs">
                  {category === "all" ? "All" : category.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Forum Posts */}
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {post.isPinned && <Pin className="h-4 w-4 text-primary" />}
                      <Badge className={getCategoryColor(post.category)}>{post.category.replace("-", " ")}</Badge>
                      {post.hasZoomMeeting && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Video className="h-3 w-3" />
                          Zoom Meeting
                        </Badge>
                      )}
                    </div>
                    <CardTitle
                      className="text-lg hover:text-primary cursor-pointer"
                      onClick={() => setSelectedPost(post)}
                    >
                      {post.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">{post.content}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{post.author}</span>
                      <Badge className={getRoleColor(post.authorRole)} variant="outline">
                        {post.authorRole}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {post.replies}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {post.views}
                    </div>
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      {post.likes}
                    </div>
                  </div>
                </div>

                {post.hasZoomMeeting && post.zoomMeetingTime && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">
                          Zoom Meeting: {new Date(post.zoomMeetingTime).toLocaleString()}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => post.zoomMeetingId && joinZoomMeeting(post.zoomMeetingId)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Video className="mr-2 h-4 w-4" />
                        Join Meeting
                      </Button>
                    </div>
                  </div>
                )}

                {!post.hasZoomMeeting && (user?.role === "educator" || user?.role === "admin") && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <ZoomMeetingDialog
                      postId={post.id}
                      postTitle={post.title}
                      onMeetingCreated={(meetingData) => handleZoomMeetingCreated(post.id, meetingData)}
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-1 mt-3">
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No discussions found</h3>
            <p className="text-muted-foreground">Try adjusting your search terms or start a new discussion.</p>
          </div>
        )}
      </div>

      {/* Post Detail Dialog */}
      {selectedPost && (
        <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-2">
                {selectedPost.isPinned && <Pin className="h-4 w-4 text-primary" />}
                <Badge className={getCategoryColor(selectedPost.category)}>
                  {selectedPost.category.replace("-", " ")}
                </Badge>
                {selectedPost.hasZoomMeeting && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Video className="h-3 w-3" />
                    Zoom Meeting
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-xl">{selectedPost.title}</DialogTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  <span>{selectedPost.author}</span>
                  <Badge className={getRoleColor(selectedPost.authorRole)} variant="outline">
                    {selectedPost.authorRole}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {new Date(selectedPost.createdAt).toLocaleDateString()}
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              <div className="prose max-w-none">
                <p>{selectedPost.content}</p>
              </div>

              {selectedPost.hasZoomMeeting && selectedPost.zoomMeetingTime && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Video className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-800">Zoom Meeting Scheduled</p>
                        <p className="text-sm text-blue-600">
                          {new Date(selectedPost.zoomMeetingTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => selectedPost.zoomMeetingId && joinZoomMeeting(selectedPost.zoomMeetingId)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Video className="mr-2 h-4 w-4" />
                      Join Meeting
                    </Button>
                  </div>
                </div>
              )}

              {/* Replies Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Replies ({selectedPost.replies})</h3>

                {/* Reply Form */}
                <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                  <Label htmlFor="reply">Add a reply</Label>
                  <Textarea
                    id="reply"
                    placeholder="Share your thoughts..."
                    rows={3}
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                    className="mt-2"
                  />
                  <Button onClick={handleReply} className="mt-2">
                    <Send className="mr-2 h-4 w-4" />
                    Post Reply
                  </Button>
                </div>

                {/* Mock Replies */}
                <div className="space-y-4">
                  {mockReplies
                    .filter((reply) => reply.postId === selectedPost.id)
                    .map((reply) => (
                      <div key={reply.id} className="p-4 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="h-4 w-4" />
                          <span className="font-medium">{reply.author}</span>
                          <Badge className={getRoleColor(reply.authorRole)} variant="outline">
                            {reply.authorRole}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(reply.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm">{reply.content}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button variant="ghost" size="sm">
                            <ThumbsUp className="h-4 w-4 mr-1" />
                            {reply.likes}
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

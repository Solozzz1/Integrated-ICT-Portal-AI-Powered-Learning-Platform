"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { MessageSquare, Search, Plus, ThumbsUp, MessageCircle, Eye, Video, Pin, Clock, User, Send, Edit, Trash2, Lock, Home } from "lucide-react"
import { ZoomMeetingDialog } from "@/components/forum/zoom-meeting-dialog"
import Hero from "@/components/hero"
import { ForumDashboard } from "@/components/forum/forum-dashboard"

// Reply Component for threaded discussions
const ReplyComponent = ({ reply, postId, onReplyAdded, currentUser, depth = 0 }: {
  reply: any
  postId: string
  onReplyAdded: () => void
  currentUser: any
  depth?: number
}) => {
  const [isReplying, setIsReplying] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitReply = async () => {
    if (!replyText.trim()) return

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/forum/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          content: replyText.trim(),
          parentId: reply.id
        })
      })

      if (res.ok) {
        setReplyText("")
        setIsReplying(false)
        onReplyAdded()
        toast.success("Reply posted")
      } else {
        toast.error("Failed to post reply")
      }
    } catch (error) {
      toast.error("Failed to post reply")
    } finally {
      setIsSubmitting(false)
    }
  }

  const maxDepth = 3
  const canReply = depth < maxDepth && currentUser

  return (
    <div className={`p-4 bg-muted/30 rounded-lg ${depth > 0 ? 'ml-6 border-l-2 border-muted-foreground/20' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
          <User className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-medium text-sm">{reply.author?.name || "Anonymous User"}</span>
            <Badge variant="outline" className="text-xs">
              {reply.author?.role?.toLowerCase() || "user"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(reply.createdAt).toLocaleDateString()} at {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="prose prose-sm max-w-none mb-3">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{reply.content}</p>
          </div>

          {canReply && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsReplying(!isReplying)}
                className="text-xs"
              >
                <MessageCircle className="h-3 w-3 mr-1" />
                Reply
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={async () => {
                  try {
                    const res = await fetch(`/api/forum/replies/${reply.id}/like`, {
                      method: "POST"
                    })
                    if (res.ok) {
                      onReplyAdded() // Refresh replies to show updated like count
                    }
                  } catch (error) {
                    console.error("Error liking reply:", error)
                  }
                }}
              >
                <ThumbsUp className="h-3 w-3 mr-1" />
                Like ({reply.likes || 0})
              </Button>
            </div>
          )}

          {isReplying && (
            <div className="mt-3 p-3 bg-background rounded-lg border">
              <Textarea
                placeholder="Write your reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={3}
                className="mb-2"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSubmitReply}
                  disabled={isSubmitting || !replyText.trim()}
                >
                  {isSubmitting ? "Posting..." : "Post Reply"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsReplying(false)
                    setReplyText("")
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nested replies */}
      {reply.children && reply.children.length > 0 && (
        <div className="mt-4 space-y-3">
          {reply.children.map((child: any) => (
            <ReplyComponent
              key={child.id}
              reply={child}
              postId={postId}
              onReplyAdded={onReplyAdded}
              currentUser={currentUser}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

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

const mockPosts: ForumPost[] = []
const mockReplies: Reply[] = []

export default function ForumPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredPosts, setFilteredPosts] = useState(mockPosts)
  const [allPosts, setAllPosts] = useState<ForumPost[]>(mockPosts)
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null)
  const [selection, setSelection] = useState<string[]>([])
  const [newPostTitle, setNewPostTitle] = useState("")
  const [newPostContent, setNewPostContent] = useState("")
  const [newPostCategory, setNewPostCategory] = useState("")
  const [newReply, setNewReply] = useState("")
  const [repliesMap, setRepliesMap] = useState<Record<string, any[]>>({})
  const [activeTab, setActiveTab] = useState("discussions")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isCreatingPost, setIsCreatingPost] = useState(false)

  const resetCreateForm = () => {
    setNewPostTitle("")
    setNewPostContent("")
    setNewPostCategory("")
    setIsCreatingPost(false)
  }

  const refreshPosts = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory)
      }
      if (searchTerm) {
        params.append("search", searchTerm)
      }

      const res = await fetch(`/api/forum/posts?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        const mapped: ForumPost[] = (data.posts || []).map((p: any) => ({
          id: p.id,
          title: p.title,
          content: p.content,
          author: p.author?.name || "Anonymous",
          authorRole: p.author?.role?.toLowerCase() || "student",
          category: p.category || "discussions",
          createdAt: p.createdAt,
          replies: p.repliesCount || 0,
          views: p.views || 0,
          likes: p.likesCount || 0,
          isPinned: p.isPinned || false,
          hasZoomMeeting: false,
          tags: p.tags || [],
        }))
        setAllPosts(mapped)
        setFilteredPosts(mapped)
      }
    } catch (error) {
      console.error("Error refreshing posts:", error)
    }
  }

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    const load = async () => {
      try {
        const params = new URLSearchParams()
        if (selectedCategory !== "all") {
          params.append("category", selectedCategory)
        }
        if (searchTerm) {
          params.append("search", searchTerm)
        }

        const res = await fetch(`/api/forum/posts?${params.toString()}`)
        if (res.ok) {
          const data = await res.json()
          const mapped: ForumPost[] = (data.posts || []).map((p: any) => ({
            id: p.id,
            title: p.title,
            content: p.content,
            author: p.author?.name || "Anonymous",
            authorRole: p.author?.role?.toLowerCase() || "student",
            category: p.category || "discussions",
            createdAt: p.createdAt,
            replies: p.repliesCount || 0,
            views: p.views || 0,
            likes: p.likesCount || 0,
            isPinned: p.isPinned || false,
            hasZoomMeeting: false,
            tags: p.tags || [],
          }))
          setAllPosts(mapped)
          setFilteredPosts(mapped)
        }
      } catch (e) {
        console.error("Error loading posts:", e)
      }
    }
    load()
  }, [selectedCategory, searchTerm])

  const loadReplies = async (postId: string) => {
    try {
      const res = await fetch(`/api/forum/replies?postId=${encodeURIComponent(postId)}`)
      if (res.ok) {
        const data = await res.json()
        // Organize replies into a hierarchical structure
        const replies = data.replies || []
        const organizedReplies = organizeReplies(replies)
        setRepliesMap((prev) => ({ ...prev, [postId]: organizedReplies }))
      }
    } catch (e) { }
  }

  const organizeReplies = (replies: any[]) => {
    const replyMap = new Map()
    const rootReplies: any[] = []

    // First pass: create map of all replies
    replies.forEach(reply => {
      reply.children = []
      replyMap.set(reply.id, reply)
    })

    // Second pass: build hierarchy
    replies.forEach(reply => {
      if (reply.parentId) {
        const parent = replyMap.get(reply.parentId)
        if (parent) {
          parent.children.push(reply)
        }
      } else {
        rootReplies.push(reply)
      }
    })

    return rootReplies
  }

  useEffect(() => {
    let filtered = allPosts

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
  }, [searchTerm, selectedCategory, allPosts])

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

  const handleCreatePost = async () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      toast.error("Please fill in both title and content")
      return
    }

    if (isCreatingPost) return // Prevent multiple submissions

    setIsCreatingPost(true)

    try {
      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newPostTitle.trim(),
          content: newPostContent.trim(),
          category: newPostCategory || "discussions",
          tags: []
        }),
      })

      if (res.ok) {
        const { post } = await res.json()
        const created: ForumPost = {
          id: post.id,
          title: post.title,
          content: post.content,
          author: user?.name || "Anonymous",
          authorRole: user?.role || "student",
          category: post.category || "discussions",
          createdAt: post.createdAt,
          replies: 0,
          views: 0,
          likes: 0,
          isPinned: false,
          hasZoomMeeting: false,
          tags: post.tags || [],
        }

        // Close dialog and reset form
        setIsCreateDialogOpen(false)
        resetCreateForm()

        // Refresh posts to get the latest data
        await refreshPosts()

        toast.success("Post created successfully!")
      } else {
        const errorData = await res.json()
        console.error("Error creating post:", errorData)
        toast.error(`Failed to create post: ${errorData.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error creating post:", error)
      toast.error("Network error. Please try again.")
    } finally {
      setIsCreatingPost(false)
    }
  }

  const handleLikePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/forum/posts/${postId}/like`, {
        method: "POST"
      })
      if (res.ok) {
        const data = await res.json()
        setAllPosts(prev => prev.map(p =>
          p.id === postId
            ? { ...p, likes: data.liked ? p.likes + 1 : Math.max(0, p.likes - 1) }
            : p
        ))
        setFilteredPosts(prev => prev.map(p =>
          p.id === postId
            ? { ...p, likes: data.liked ? p.likes + 1 : Math.max(0, p.likes - 1) }
            : p
        ))
      }
    } catch (error) {
      console.error("Error liking post:", error)
    }
  }

  const handleViewPost = async (postId: string) => {
    try {
      await fetch(`/api/forum/posts/${postId}/view`, {
        method: "POST"
      })
    } catch (error) {
      console.error("Error recording view:", error)
    }
  }

  // Load replies when a post is selected
  useEffect(() => {
    if (selectedPost && !repliesMap[selectedPost.id]) {
      loadReplies(selectedPost.id)
    }
  }, [selectedPost])

  const handleDeletePost = async (postId: string) => {
    const previous = allPosts
    setAllPosts((prev) => prev.filter((p) => p.id !== postId))
    setFilteredPosts((prev) => prev.filter((p) => p.id !== postId))
    try {
      const res = await fetch("/api/forum/posts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: postId }),
      })
      if (!res.ok) throw new Error()
      toast.success("Post deleted")
    } catch (e) {
      toast.error("Failed to delete post")
      setAllPosts(previous)
      setFilteredPosts(previous)
    }
  }

  const handleEditPost = async (postId: string, updates: { title?: string; content?: string }) => {
    try {
      const res = await fetch("/api/forum/posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: postId, ...updates }),
      })
      if (!res.ok) throw new Error()
      const { post } = await res.json()
      setAllPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, title: post.title, content: post.content } : p)))
      setFilteredPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, title: post.title, content: post.content } : p)))
      toast.success("Post updated")
    } catch (e) {
      toast.error("Failed to update post")
    }
  }

  const handleReply = async () => {
    if (!newReply || !selectedPost) return
    const res = await fetch("/api/forum/replies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: selectedPost.id, content: newReply }),
    })
    if (res.ok) {
      setNewReply("")
      loadReplies(selectedPost.id)
      toast.success("Reply posted")
    }
    else {
      toast.error("Failed to post reply")
    }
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
      <Hero
        title={<>Connect & Share Knowledge</>}
        subtitle="Ask questions, collaborate with peers, and join study groups."
        ctas={[{ label: "New Post", variant: "gradient", onClick: () => setIsCreateDialogOpen(true) }]}
      />
      <header className="border-b border-border bg-card">
        <div className="flex h-14 items-center justify-end px-6">
          <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
            setIsCreateDialogOpen(open)
            if (!open) resetCreateForm()
          }}>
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
                    required
                    minLength={3}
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
                    required
                    minLength={1}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    className="flex-1"
                    disabled={isCreatingPost}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreatePost}
                    className="flex-1"
                    disabled={isCreatingPost}
                  >
                    {isCreatingPost ? "Creating..." : "Create Post"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="p-6">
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
        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          </TabsList>

          <TabsContent value="discussions" className="space-y-6">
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

            {/* Moderation Panel */}
            {(user?.role === 'admin' || user?.role === 'educator') && (
              <Card className="mb-4 ui-shadow-elevated">
                <CardHeader>
                  <CardTitle className="text-sm">Moderation</CardTitle>
                  <CardDescription>Pin/Lock selected posts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={selection.length === 0} onClick={async () => {
                      try {
                        await Promise.all(selection.map((id) => fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isPinned: true }) })))
                        setAllPosts((prev) => prev.map(p => selection.includes(p.id) ? { ...p, isPinned: true } : p))
                        setFilteredPosts((prev) => prev.map(p => selection.includes(p.id) ? { ...p, isPinned: true } : p))
                        setSelection([])
                        toast.success('Pinned selected')
                      } catch { toast.error('Failed') }
                    }}>Pin Selected</Button>
                    <Button variant="outline" size="sm" disabled={selection.length === 0} onClick={async () => {
                      try {
                        await Promise.all(selection.map((id) => fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isLocked: true }) })))
                        setAllPosts((prev) => prev.map(p => selection.includes(p.id) ? ({ ...p, isLocked: true } as any) : p))
                        setFilteredPosts((prev) => prev.map(p => selection.includes(p.id) ? ({ ...p, isLocked: true } as any) : p))
                        setSelection([])
                        toast.success('Locked selected')
                      } catch { toast.error('Failed') }
                    }}>Lock Selected</Button>
                    <Button variant="outline" size="sm" disabled={selection.length === 0} onClick={async () => {
                      try {
                        await Promise.all(selection.map((id) => fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isPinned: false }) })))
                        setAllPosts((prev) => prev.map(p => selection.includes(p.id) ? { ...p, isPinned: false } : p))
                        setFilteredPosts((prev) => prev.map(p => selection.includes(p.id) ? { ...p, isPinned: false } : p))
                        setSelection([])
                        toast.success('Unpinned selected')
                      } catch { toast.error('Failed') }
                    }}>Unpin Selected</Button>
                    <Button variant="outline" size="sm" disabled={selection.length === 0} onClick={async () => {
                      try {
                        await Promise.all(selection.map((id) => fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isLocked: false }) })))
                        setAllPosts((prev) => prev.map(p => selection.includes(p.id) ? ({ ...p, isLocked: false } as any) : p))
                        setFilteredPosts((prev) => prev.map(p => selection.includes(p.id) ? ({ ...p, isLocked: false } as any) : p))
                        setSelection([])
                        toast.success('Unlocked selected')
                      } catch { toast.error('Failed') }
                    }}>Unlock Selected</Button>
                    <Button variant="destructive" size="sm" disabled={selection.length === 0} onClick={async () => {
                      if (!confirm('Delete selected posts?')) return
                      const prevAll = allPosts
                      const prevFiltered = filteredPosts
                      setAllPosts((prev) => prev.filter(p => !selection.includes(p.id)))
                      setFilteredPosts((prev) => prev.filter(p => !selection.includes(p.id)))
                      try {
                        await Promise.all(selection.map((id) => fetch('/api/forum/posts', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })))
                        setSelection([])
                        toast.success('Deleted selected')
                      } catch {
                        toast.error('Failed to delete selected')
                        setAllPosts(prevAll)
                        setFilteredPosts(prevFiltered)
                      }
                    }}>Delete Selected</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Forum Posts */}
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <Card key={post.id} className="ui-shadow-elevated transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {post.isPinned && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Pin className="h-3 w-3" /> Pinned
                            </Badge>
                          )}
                          {(post as any).isLocked && (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <Lock className="h-3 w-3" /> Locked
                            </Badge>
                          )}
                          <Badge className={getCategoryColor(post.category)}>{post.category.replace("-", " ")}</Badge>
                          {post.hasZoomMeeting && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Video className="h-3 w-3" />
                              Zoom Meeting
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {(user?.role === 'admin' || user?.role === 'educator') && (
                            <input type="checkbox" checked={selection.includes(post.id)} onChange={(e) => setSelection((prev) => e.target.checked ? [...new Set([...prev, post.id])] : prev.filter(id => id !== post.id))} />
                          )}
                          <CardTitle
                            className="text-lg hover:text-primary cursor-pointer"
                            onClick={() => {
                              setSelectedPost(post)
                              handleViewPost(post.id)
                            }}
                          >
                            {post.title}
                          </CardTitle>
                        </div>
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
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLikePost(post.id)}
                          className="flex items-center gap-1 hover:text-primary"
                        >
                          <ThumbsUp className="h-4 w-4" />
                          {post.likes}
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* Show edit/delete for admins and authors by simple heuristic */}
                        {(user?.role === "admin" || user?.name === post.author) && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const newTitle = prompt("Edit title", post.title) || post.title
                                const newContent = prompt("Edit content", post.content) || post.content
                                handleEditPost(post.id, { title: newTitle, content: newContent })
                              }}
                            >
                              <Edit className="h-4 w-4 mr-1" /> Edit
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDeletePost(post.id)}>
                              <Trash2 className="h-4 w-4 mr-1" /> Delete
                            </Button>
                            <Button
                              variant={post.isPinned ? "secondary" : "outline"}
                              size="sm"
                              onClick={async () => {
                                try {
                                  const res = await fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: post.id, isPinned: !post.isPinned }) })
                                  if (!res.ok) throw new Error()
                                  setAllPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, isPinned: !p.isPinned } : p))
                                  setFilteredPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, isPinned: !p.isPinned } : p))
                                } catch { toast.error('Failed to toggle pin') }
                              }}
                            >
                              <Pin className="h-4 w-4 mr-1" /> {post.isPinned ? 'Unpin' : 'Pin'}
                            </Button>
                            <Button
                              variant={post.hasZoomMeeting ? "secondary" : "outline"}
                              size="sm"
                              onClick={async () => {
                                try {
                                  const res = await fetch('/api/forum/posts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: post.id, isLocked: !(post as any).isLocked }) })
                                  if (!res.ok) throw new Error()
                                  setAllPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, isLocked: !((p as any).isLocked) } : p))
                                  setFilteredPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, isLocked: !((p as any).isLocked) } : p))
                                } catch { toast.error('Failed to toggle lock') }
                              }}
                            >
                              <Lock className="h-4 w-4 mr-1" /> Lock
                            </Button>
                          </>
                        )}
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
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <ForumDashboard />
          </TabsContent>
        </Tabs>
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
                  <Button onClick={handleReply} className="mt-2" disabled={(selectedPost as any).isLocked && user?.role !== 'admin'}>
                    <Send className="mr-2 h-4 w-4" />
                    Post Reply
                  </Button>
                  {(selectedPost as any).isLocked && user?.role !== 'admin' && (
                    <p className="text-xs text-muted-foreground mt-2">This post is locked. Only admins can reply.</p>
                  )}
                </div>

                {/* Replies */}
                <div className="space-y-4">
                  {(repliesMap[selectedPost.id] || []).map((reply) => (
                    <ReplyComponent
                      key={reply.id}
                      reply={reply}
                      postId={selectedPost.id}
                      onReplyAdded={() => loadReplies(selectedPost.id)}
                      currentUser={user}
                    />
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

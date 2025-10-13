"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { MessageSquare, Send, Edit, Trash2, Reply, Loader2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Comment {
    id: string
    content: string
    authorId: string
    isEdited: boolean
    createdAt: string
    updatedAt: string
    author: {
        id: string
        name: string
        email: string
        role: string
    }
    replies?: Comment[]
}

interface CommentSectionProps {
    entityId: string
    entityType: "news" | "resource" | "innovation"
}

export function CommentSection({ entityId, entityType }: CommentSectionProps) {
    const { user } = useAuth()
    const [comments, setComments] = useState<Comment[]>([])
    const [loading, setLoading] = useState(true)
    const [newComment, setNewComment] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [replyingTo, setReplyingTo] = useState<string | null>(null)
    const [replyContent, setReplyContent] = useState("")
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editContent, setEditContent] = useState("")

    useEffect(() => {
        loadComments()
    }, [entityId, entityType])

    const loadComments = async () => {
        try {
            const res = await fetch(`/api/comments?entityId=${entityId}&entityType=${entityType}`)
            if (res.ok) {
                const data = await res.json()
                setComments(data.comments || [])
            }
        } catch (error) {
            console.error("Error loading comments:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitComment = async () => {
        if (!user) {
            toast.error("Please login to comment")
            return
        }

        if (!newComment.trim()) {
            toast.error("Comment cannot be empty")
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch("/api/comments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: newComment,
                    entityId,
                    entityType
                })
            })

            if (res.ok) {
                setNewComment("")
                await loadComments()
                toast.success("Comment posted!")
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to post comment")
            }
        } catch (error) {
            console.error("Error posting comment:", error)
            toast.error("Failed to post comment")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleSubmitReply = async (parentId: string) => {
        if (!user) {
            toast.error("Please login to reply")
            return
        }

        if (!replyContent.trim()) {
            toast.error("Reply cannot be empty")
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch("/api/comments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: replyContent,
                    entityId,
                    entityType,
                    parentId
                })
            })

            if (res.ok) {
                setReplyContent("")
                setReplyingTo(null)
                await loadComments()
                toast.success("Reply posted!")
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to post reply")
            }
        } catch (error) {
            console.error("Error posting reply:", error)
            toast.error("Failed to post reply")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleEditComment = async (commentId: string) => {
        if (!editContent.trim()) {
            toast.error("Comment cannot be empty")
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch("/api/comments", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: commentId,
                    content: editContent
                })
            })

            if (res.ok) {
                setEditingId(null)
                setEditContent("")
                await loadComments()
                toast.success("Comment updated!")
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to update comment")
            }
        } catch (error) {
            console.error("Error updating comment:", error)
            toast.error("Failed to update comment")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDeleteComment = async (commentId: string) => {
        if (!confirm("Are you sure you want to delete this comment?")) return

        try {
            const res = await fetch("/api/comments", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: commentId })
            })

            if (res.ok) {
                await loadComments()
                toast.success("Comment deleted!")
            } else {
                const error = await res.json()
                toast.error(error.error || "Failed to delete comment")
            }
        } catch (error) {
            console.error("Error deleting comment:", error)
            toast.error("Failed to delete comment")
        }
    }

    const renderComment = (comment: Comment, isReply = false) => {
        const isAuthor = user?.id === comment.authorId
        const isAdmin = user?.role === "admin"
        const canEdit = isAuthor || isAdmin
        const isEditing = editingId === comment.id

        return (
            <div key={comment.id} className={`${isReply ? "ml-12 mt-4" : "mb-6"}`}>
                <div className="flex gap-3">
                    <Avatar className="h-10 w-10">
                        <AvatarFallback>
                            {comment.author.name?.[0] || comment.author.email[0].toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="bg-muted rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">{comment.author.name || comment.author.email}</span>
                                    {comment.author.role === "ADMIN" && (
                                        <Badge variant="default" className="text-xs">Admin</Badge>
                                    )}
                                    {comment.author.role === "EDUCATOR" && (
                                        <Badge variant="secondary" className="text-xs">Educator</Badge>
                                    )}
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                    {comment.isEdited && " (edited)"}
                                </span>
                            </div>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <Textarea
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        rows={3}
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => handleEditComment(comment.id)}
                                            disabled={isSubmitting}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setEditingId(null)
                                                setEditContent("")
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                            )}
                        </div>
                        {!isEditing && (
                            <div className="flex gap-2 mt-2">
                                {user && !isReply && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setReplyingTo(comment.id)}
                                    >
                                        <Reply className="h-3 w-3 mr-1" />
                                        Reply
                                    </Button>
                                )}
                                {canEdit && (
                                    <>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setEditingId(comment.id)
                                                setEditContent(comment.content)
                                            }}
                                        >
                                            <Edit className="h-3 w-3 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDeleteComment(comment.id)}
                                        >
                                            <Trash2 className="h-3 w-3 mr-1" />
                                            Delete
                                        </Button>
                                    </>
                                )}
                            </div>
                        )}
                        {replyingTo === comment.id && (
                            <div className="mt-3 space-y-2">
                                <Textarea
                                    placeholder="Write your reply..."
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                    rows={3}
                                />
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        onClick={() => handleSubmitReply(comment.id)}
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post Reply"}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            setReplyingTo(null)
                                            setReplyContent("")
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        )}
                        {comment.replies && comment.replies.length > 0 && (
                            <div className="mt-4 space-y-4">
                                {comment.replies.map(reply => renderComment(reply, true))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <Card>
                <CardContent className="py-8">
                    <div className="flex justify-center">
                        <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Comments ({comments.length})
                </CardTitle>
            </CardHeader>
            <CardContent>
                {user ? (
                    <div className="mb-6">
                        <Textarea
                            placeholder="Write a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            rows={4}
                        />
                        <Button
                            onClick={handleSubmitComment}
                            disabled={isSubmitting || !newComment.trim()}
                            className="mt-2"
                        >
                            {isSubmitting ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4 mr-2" />
                            )}
                            Post Comment
                        </Button>
                    </div>
                ) : (
                    <div className="mb-6 p-4 bg-muted rounded-lg text-center">
                        <p className="text-sm text-muted-foreground">
                            Please login to leave a comment
                        </p>
                    </div>
                )}

                <div className="space-y-4">
                    {comments.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                            No comments yet. Be the first to comment!
                        </p>
                    ) : (
                        comments.map(comment => renderComment(comment))
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

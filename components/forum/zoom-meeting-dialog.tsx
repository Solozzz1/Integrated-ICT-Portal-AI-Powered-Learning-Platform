"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Video } from "lucide-react"
import { toast } from "sonner"

interface ZoomMeetingDialogProps {
  postId: string
  postTitle: string
  onMeetingCreated: (meetingData: any) => void
}

export function ZoomMeetingDialog({ postId, postTitle, onMeetingCreated }: ZoomMeetingDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [meetingData, setMeetingData] = useState({
    startTime: "",
    duration: 60,
  })

  const createZoomMeeting = async () => {
    if (!meetingData.startTime) {
      toast.error("Please select a start time for the meeting")
      return
    }

    setIsCreating(true)
    try {
      const response = await fetch(`/api/forum/posts/${postId}/zoom`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: postTitle,
          startTime: meetingData.startTime,
          duration: meetingData.duration,
        }),
      })

      if (response.ok) {
        const meeting = await response.json()
        onMeetingCreated(meeting)
        setIsOpen(false)
        setMeetingData({ startTime: "", duration: 60 })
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Video className="mr-2 h-4 w-4" />
          Schedule Zoom Meeting
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Zoom Meeting</DialogTitle>
          <DialogDescription>Create a virtual meeting for this forum discussion.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="topic">Discussion Topic</Label>
            <Input id="topic" value={postTitle} disabled className="bg-muted" />
          </div>
          <div>
            <Label htmlFor="startTime">Start Date & Time</Label>
            <Input
              id="startTime"
              type="datetime-local"
              value={meetingData.startTime}
              onChange={(e) => setMeetingData((prev) => ({ ...prev, startTime: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              min="15"
              max="480"
              value={meetingData.duration}
              onChange={(e) => setMeetingData((prev) => ({ ...prev, duration: Number.parseInt(e.target.value) }))}
            />
          </div>
          <Button onClick={createZoomMeeting} disabled={isCreating} className="w-full">
            {isCreating ? "Creating Meeting..." : "Create Zoom Meeting"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

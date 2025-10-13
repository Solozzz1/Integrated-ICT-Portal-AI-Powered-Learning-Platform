import { prisma } from "@/lib/prisma"

export interface CreateNotificationData {
    userId: string
    title: string
    message: string
    type: "course_update" | "achievement" | "forum_reply" | "study_group" | "deadline" | "system" | "innovation"
    actionUrl?: string
    data?: any
}

export class NotificationService {
    static async createNotification(data: CreateNotificationData) {
        try {
            const notification = await prisma.userNotification.create({
                data: {
                    userId: data.userId,
                    title: data.title,
                    message: data.message,
                    type: data.type,
                    data: data.data,
                    isRead: false
                }
            })
        } catch (error) {
            console.error("Error creating notification:", error)
            throw error
        }
    }

    static async getUserNotifications(userId: string, limit = 20) {
        try {
            const notifications = await prisma.userNotification.findMany({
                where: { userId },
                orderBy: { createdAt: "desc" },
                take: limit
            })

            return notifications.map(notification => ({
                id: notification.id,
                title: notification.title,
                message: notification.message,
                type: notification.type,
                isRead: notification.isRead,
                createdAt: notification.createdAt,
                data: notification.data
            }))
        } catch (error) {
            console.error("Error fetching user notifications:", error)
            throw error
        }
    }

    static async markAsRead(notificationId: string, userId: string) {
        try {
            await prisma.userNotification.updateMany({
                where: {
                    id: notificationId,
                    userId: userId
                },
                data: {
                    isRead: true
                }
            })
        } catch (error) {
            console.error("Error marking notification as read:", error)
            throw error
        }
    }

    static async markAllAsRead(userId: string) {
        try {
            await prisma.userNotification.updateMany({
                where: {
                    userId: userId,
                    isRead: false
                },
                data: {
                    isRead: true
                }
            })
        } catch (error) {
            console.error("Error marking all notifications as read:", error)
            throw error
        }
    }

    static async deleteNotification(notificationId: string, userId: string) {
        try {
            await prisma.userNotification.deleteMany({
                where: {
                    id: notificationId,
                    userId: userId
                }
            })
        } catch (error) {
            console.error("Error deleting notification:", error)
            throw error
        }
    }

    static async getUnreadCount(userId: string) {
        try {
            const count = await prisma.userNotification.count({
                where: {
                    userId: userId,
                    isRead: false
                }
            })
            return count
        } catch (error) {
            console.error("Error getting unread count:", error)
            return 0
        }
    }

    // Helper method to create system notifications
    static async createSystemNotification(
        userId: string,
        title: string,
        message: string
    ) {
        return this.createNotification({
            userId,
            title,
            message,
            type: "system"
        })
    }

    // Helper method to create course notifications
    static async createCourseNotification(
        userId: string,
        title: string,
        message: string,
        courseId: string
    ) {
        return this.createNotification({
            userId,
            title,
            message,
            type: "course_update",
            data: { courseId }
        })
    }

    // Helper method to create achievement notifications
    static async createAchievementNotification(
        userId: string,
        title: string,
        message: string,
        achievementData?: any
    ) {
        return this.createNotification({
            userId,
            title,
            message,
            type: "achievement",
            data: achievementData
        })
    }

    // Create welcome notifications for new users
    static async createWelcomeNotifications(userId: string) {
        const welcomeNotifications = [
            {
                userId,
                title: "Welcome to Zimbabwe ICT Portal!",
                message: "You've successfully joined our digital learning community. Start exploring courses and connecting with fellow learners.",
                type: "system" as const,
                data: { action: "welcome" }
            },
            {
                userId,
                title: "Get Started Guide",
                message: "Check out our learning resources, join study groups, and explore the innovation lab to begin your journey.",
                type: "system" as const,
                data: { action: "guide" }
            }
        ]

        for (const notification of welcomeNotifications) {
            await this.createNotification(notification)
        }
    }

    // Create study group notifications
    static async createStudyGroupNotification(userId: string, groupName: string, action: string, groupId?: string) {
        const messages = {
            joined: `You've successfully joined "${groupName}". Start collaborating with your study group!`,
            invited: `You've been invited to join "${groupName}". Accept the invitation to start learning together!`,
            meeting: `A new meeting has been scheduled for "${groupName}". Check the details and join!`,
            left: `You've left "${groupName}". You can rejoin anytime if the group is still open.`
        }

        return await this.createNotification({
            userId,
            title: `Study Group ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: messages[action as keyof typeof messages] || `Update for "${groupName}"`,
            type: "study_group",
            data: { groupId, action }
        })
    }

    // Create innovation project notifications
    static async createInnovationNotification(userId: string, projectTitle: string, action: string, projectId?: string) {
        const messages = {
            created: `Your innovation project "${projectTitle}" has been created successfully. Start working on it!`,
            approved: `Congratulations! Your project "${projectTitle}" has been approved and is now in development.`,
            rejected: `Your project "${projectTitle}" needs some revisions. Please review the feedback and resubmit.`,
            completed: `Amazing work! Your project "${projectTitle}" has been completed successfully.`
        }

        return await this.createNotification({
            userId,
            title: `Innovation Project ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: messages[action as keyof typeof messages] || `Update for "${projectTitle}"`,
            type: "innovation",
            data: { projectId, action }
        })
    }

    // Create forum notifications
    static async createForumNotification(userId: string, postTitle: string, action: string, postId?: string) {
        const messages = {
            created: `Your post "${postTitle}" has been created successfully. Start engaging with the community!`,
            reply: `Someone replied to your post "${postTitle}". Check out the discussion!`,
            mention: `You were mentioned in a post "${postTitle}". See what they said!`,
            like: `Your post "${postTitle}" received a like. Keep up the great discussions!`
        }

        return await this.createNotification({
            userId,
            title: `Forum ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: messages[action as keyof typeof messages] || `Update for "${postTitle}"`,
            type: "forum_reply",
            data: { postId, action }
        })
    }

    // Create news notifications
    static async createNewsNotification(userId: string, newsTitle: string, action: string, newsId?: string) {
        const messages = {
            published: `New article "${newsTitle}" has been published! Check it out for the latest updates.`,
            updated: `The article "${newsTitle}" has been updated with new information.`,
            featured: `The article "${newsTitle}" is now featured on the portal. Don't miss it!`
        }

        return await this.createNotification({
            userId,
            title: `News ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: messages[action as keyof typeof messages] || `Update for "${newsTitle}"`,
            type: "system",
            actionUrl: newsId ? `/news/${newsId}` : "/news",
            data: { newsId, action }
        })
    }

    // Broadcast news notification to all users
    static async broadcastNewsNotification(newsTitle: string, action: string, newsId?: string) {
        try {
            // Get all active users
            const users = await prisma.user.findMany({
                where: { isActive: true },
                select: { id: true }
            })

            // Create notifications for all users
            const notifications = users.map(user => ({
                userId: user.id,
                title: `News ${action.charAt(0).toUpperCase() + action.slice(1)}`,
                message: action === 'published'
                    ? `New article "${newsTitle}" has been published! Check it out for the latest updates.`
                    : `The article "${newsTitle}" has been updated with new information.`,
                type: "system" as const,
                actionUrl: newsId ? `/news/${newsId}` : "/news",
                data: { newsId, action }
            }))

            // Create all notifications
            await Promise.all(notifications.map(notification => this.createNotification(notification)))
        } catch (error) {
            console.error("Error broadcasting news notification:", error)
            throw error
        }
    }

    // Create meeting notifications
    static async createMeetingNotification(userId: string, meetingTopic: string, action: string, meetingId?: string, scheduledFor?: Date) {
        const messages = {
            scheduled: `Meeting "${meetingTopic}" has been scheduled${scheduledFor ? ` for ${scheduledFor.toLocaleDateString()}` : ''}.`,
            reminder: `Reminder: Meeting "${meetingTopic}" starts soon! Don't forget to join.`,
            started: `Meeting "${meetingTopic}" has started. Join now!`,
            cancelled: `Meeting "${meetingTopic}" has been cancelled.`,
            updated: `Meeting "${meetingTopic}" has been updated. Check the new details.`
        }

        return await this.createNotification({
            userId,
            title: `Meeting ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: messages[action as keyof typeof messages] || `Update for "${meetingTopic}"`,
            type: "system",
            actionUrl: "/meetings",
            data: { meetingId, action, scheduledFor }
        })
    }

    // Broadcast meeting notification to all users
    static async broadcastMeetingNotification(meetingTopic: string, action: string, meetingId?: string, scheduledFor?: Date) {
        try {
            // Get all active users
            const users = await prisma.user.findMany({
                where: { isActive: true },
                select: { id: true }
            })

            // Create notifications for all users
            const notifications = users.map(user => ({
                userId: user.id,
                title: `Meeting ${action.charAt(0).toUpperCase() + action.slice(1)}`,
                message: action === 'scheduled'
                    ? `New meeting "${meetingTopic}" has been scheduled${scheduledFor ? ` for ${scheduledFor.toLocaleDateString()}` : ''}. Join to learn and collaborate!`
                    : `Meeting "${meetingTopic}" update: ${action}`,
                type: "system" as const,
                actionUrl: "/meetings",
                data: { meetingId, action, scheduledFor }
            }))

            // Create all notifications
            await Promise.all(notifications.map(notification => this.createNotification(notification)))
        } catch (error) {
            console.error("Error broadcasting meeting notification:", error)
            throw error
        }
    }
}

"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import Sidebar from "@/components/navigation/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Bell, BellOff, Mail, MessageSquare, BookOpen, Users, Zap } from "lucide-react"

interface NotificationSettings {
    emailNotifications: boolean
    pushNotifications: boolean
    courseUpdates: boolean
    forumReplies: boolean
    studyGroupInvites: boolean
    achievementAlerts: boolean
    systemAnnouncements: boolean
    innovationUpdates: boolean
}

export default function NotificationSettingsPage() {
    const { user, isLoading } = useAuth()
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [settings, setSettings] = useState<NotificationSettings>({
        emailNotifications: true,
        pushNotifications: true,
        courseUpdates: true,
        forumReplies: true,
        studyGroupInvites: true,
        achievementAlerts: true,
        systemAnnouncements: true,
        innovationUpdates: true
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadSettings()
    }, [])

    const loadSettings = async () => {
        try {
            // In a real app, this would fetch from an API
            // For now, we'll use localStorage or default values
            const savedSettings = localStorage.getItem('notification-settings')
            if (savedSettings) {
                setSettings(JSON.parse(savedSettings))
            }
        } catch (error) {
            console.error("Error loading notification settings:", error)
        } finally {
            setLoading(false)
        }
    }

    const saveSettings = async () => {
        try {
            setSaving(true)
            // In a real app, this would save to an API
            localStorage.setItem('notification-settings', JSON.stringify(settings))

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))

            // Show success message
            alert("Notification settings saved successfully!")
        } catch (error) {
            console.error("Error saving notification settings:", error)
            alert("Failed to save settings. Please try again.")
        } finally {
            setSaving(false)
        }
    }

    const updateSetting = (key: keyof NotificationSettings, value: boolean) => {
        setSettings(prev => ({ ...prev, [key]: value }))
    }

    if (isLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading notification settings...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
                    <p>Please log in to manage your notification settings.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                {/* Sidebar */}
                <Sidebar
                    user={user}
                    isCollapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                />

                {/* Main Content */}
                <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
                    <div className="p-6">
                        <div className="max-w-4xl mx-auto">
                            {/* Header */}
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold mb-2">Notification Settings</h1>
                                <p className="text-muted-foreground">
                                    Manage how and when you receive notifications from the Zimbabwe ICT Portal.
                                </p>
                            </div>

                            {/* General Settings */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bell className="h-5 w-5" />
                                        General Settings
                                    </CardTitle>
                                    <CardDescription>
                                        Configure your overall notification preferences
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="email-notifications">Email Notifications</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Receive notifications via email
                                            </p>
                                        </div>
                                        <Switch
                                            id="email-notifications"
                                            checked={settings.emailNotifications}
                                            onCheckedChange={(checked) => updateSetting('emailNotifications', checked)}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="push-notifications">Push Notifications</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Receive browser push notifications
                                            </p>
                                        </div>
                                        <Switch
                                            id="push-notifications"
                                            checked={settings.pushNotifications}
                                            onCheckedChange={(checked) => updateSetting('pushNotifications', checked)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Learning Notifications */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BookOpen className="h-5 w-5" />
                                        Learning & Courses
                                    </CardTitle>
                                    <CardDescription>
                                        Stay updated on your learning progress and course activities
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="course-updates">Course Updates</Label>
                                            <p className="text-sm text-muted-foreground">
                                                New lessons, assignments, and course announcements
                                            </p>
                                        </div>
                                        <Switch
                                            id="course-updates"
                                            checked={settings.courseUpdates}
                                            onCheckedChange={(checked) => updateSetting('courseUpdates', checked)}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="achievement-alerts">Achievement Alerts</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Notifications when you earn badges and complete milestones
                                            </p>
                                        </div>
                                        <Switch
                                            id="achievement-alerts"
                                            checked={settings.achievementAlerts}
                                            onCheckedChange={(checked) => updateSetting('achievementAlerts', checked)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Community Notifications */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Community & Social
                                    </CardTitle>
                                    <CardDescription>
                                        Stay connected with the learning community
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="forum-replies">Forum Replies</Label>
                                            <p className="text-sm text-muted-foreground">
                                                When someone replies to your forum posts
                                            </p>
                                        </div>
                                        <Switch
                                            id="forum-replies"
                                            checked={settings.forumReplies}
                                            onCheckedChange={(checked) => updateSetting('forumReplies', checked)}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="study-group-invites">Study Group Invites</Label>
                                            <p className="text-sm text-muted-foreground">
                                                When you're invited to join study groups
                                            </p>
                                        </div>
                                        <Switch
                                            id="study-group-invites"
                                            checked={settings.studyGroupInvites}
                                            onCheckedChange={(checked) => updateSetting('studyGroupInvites', checked)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* System Notifications */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bell className="h-5 w-5" />
                                        System & Updates
                                    </CardTitle>
                                    <CardDescription>
                                        Important system announcements and updates
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="system-announcements">System Announcements</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Important updates about the platform and maintenance
                                            </p>
                                        </div>
                                        <Switch
                                            id="system-announcements"
                                            checked={settings.systemAnnouncements}
                                            onCheckedChange={(checked) => updateSetting('systemAnnouncements', checked)}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="innovation-updates">Innovation Updates</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Updates about innovation projects and opportunities
                                            </p>
                                        </div>
                                        <Switch
                                            id="innovation-updates"
                                            checked={settings.innovationUpdates}
                                            onCheckedChange={(checked) => updateSetting('innovationUpdates', checked)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Save Button */}
                            <div className="flex justify-end gap-4">
                                <Button variant="outline" onClick={() => window.history.back()}>
                                    Cancel
                                </Button>
                                <Button onClick={saveSettings} disabled={saving}>
                                    {saving ? "Saving..." : "Save Settings"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, Shield } from "lucide-react"

interface AdminSettings {
    baseUrl: string
    timezone: string
    storageType: string
    s3Bucket?: string | null
    s3Region?: string | null
    zoomConfigured: boolean
    openAiModel?: string | null
    client: {
        baseUrl: string
        timezone: string
    }
}

export default function AdminSettingsPage() {
    const { user, isLoading: authLoading } = useAuth()
    const router = useRouter()
    const [settings, setSettings] = useState<AdminSettings | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!authLoading && (!user || user.role !== "admin")) {
            router.push("/")
        }
    }, [user, authLoading, router])

    useEffect(() => {
        if (user?.role === "admin") {
            loadSettings()
        }
    }, [user])

    const loadSettings = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/admin/settings')
            if (res.ok) {
                const data = await res.json()
                setSettings(data.settings)
            }
        } finally {
            setLoading(false)
        }
    }

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading Settings...</p>
                </div>
            </div>
        )
    }

    if (!user || user.role !== "admin") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
                    <p className="text-muted-foreground">You don't have permission to access this page.</p>
                    <Button onClick={() => router.push("/")} className="mt-4">
                        Return to Dashboard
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
                        <Button variant="ghost" onClick={() => router.push("/admin")}>
                            ← Back to Admin
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold text-foreground">System Settings</h1>
                            <p className="text-xs text-muted-foreground">View-only settings. Update via .env</p>
                        </div>
                    </div>
                    <Badge variant="outline" className="text-red-600 border-red-200">
                        Admin
                    </Badge>
                </div>
            </header>

            <div className="p-6 space-y-6 max-w-5xl mx-auto">
                {/* Notice */}
                <div className="flex items-start gap-3 p-4 border rounded-lg bg-yellow-50">
                    <AlertTriangle className="h-5 w-5 text-yellow-700 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                        <p className="font-medium">Configuration is managed via environment variables (.env).</p>
                        <p>To change these values, update your .env file and restart the server.</p>
                    </div>
                </div>

                {/* Core */}
                <Card>
                    <CardHeader>
                        <CardTitle>Core</CardTitle>
                        <CardDescription>Essential application configuration</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Base URL</Label>
                            <Input value={settings?.baseUrl || ''} readOnly />
                        </div>
                        <div>
                            <Label>Timezone</Label>
                            <Input value={settings?.timezone || ''} readOnly />
                        </div>
                    </CardContent>
                </Card>

                {/* Storage */}
                <Card>
                    <CardHeader>
                        <CardTitle>Storage</CardTitle>
                        <CardDescription>File storage configuration</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label>Type</Label>
                            <Input value={settings?.storageType || ''} readOnly />
                        </div>
                        <div>
                            <Label>S3 Bucket</Label>
                            <Input value={settings?.s3Bucket || ''} readOnly />
                        </div>
                        <div>
                            <Label>S3 Region</Label>
                            <Input value={settings?.s3Region || ''} readOnly />
                        </div>
                    </CardContent>
                </Card>

                {/* Integrations */}
                <Card>
                    <CardHeader>
                        <CardTitle>Integrations</CardTitle>
                        <CardDescription>External services configuration</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Zoom</Label>
                            <Input value={settings?.zoomConfigured ? 'Configured' : 'Not Configured'} readOnly />
                        </div>
                        <div>
                            <Label>OpenAI Model</Label>
                            <Input value={settings?.openAiModel || ''} readOnly />
                        </div>
                    </CardContent>
                </Card>

                {/* Client */}
                <Card>
                    <CardHeader>
                        <CardTitle>Client</CardTitle>
                        <CardDescription>Browser-exposed configuration</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Public Base URL</Label>
                            <Input value={settings?.client.baseUrl || ''} readOnly />
                        </div>
                        <div>
                            <Label>Public Timezone</Label>
                            <Input value={settings?.client.timezone || ''} readOnly />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}



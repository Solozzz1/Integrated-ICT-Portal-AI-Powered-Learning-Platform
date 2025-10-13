"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InnovationForm } from "@/components/innovations/innovation-form"
import { InnovationsList } from "@/components/innovations/innovations-list"
import { Lightbulb, Plus, Home } from "lucide-react"

export default function InnovationsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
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
                <h1 className="text-xl font-bold text-foreground">Innovation Hub</h1>
                <p className="text-xs text-muted-foreground">
                  Submit and showcase your innovative projects
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue={showForm ? "submit" : "browse"} className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="browse" onClick={() => setShowForm(false)}>
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Browse Innovations
                </TabsTrigger>
                <TabsTrigger value="my-innovations">My Innovations</TabsTrigger>
                <TabsTrigger value="submit" onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Innovation
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="browse" className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg p-6 border">
                <h2 className="text-2xl font-bold mb-2">Discover Innovations</h2>
                <p className="text-muted-foreground">
                  Explore innovative projects from students across Zimbabwe. Get inspired and
                  collaborate on cutting-edge ideas.
                </p>
              </div>
              <InnovationsList key={refreshKey} />
            </TabsContent>

            <TabsContent value="my-innovations" className="space-y-6">
              <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950 rounded-lg p-6 border">
                <h2 className="text-2xl font-bold mb-2">My Innovations</h2>
                <p className="text-muted-foreground">
                  Manage your innovation projects. Edit, update status, and track your progress.
                </p>
              </div>
              <InnovationsList
                key={`my-${refreshKey}`}
                filterByAuthor={user.id}
                showActions={true}
                onRefresh={() => setRefreshKey((prev) => prev + 1)}
              />
            </TabsContent>

            <TabsContent value="submit" className="space-y-6">
              <div className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-950 dark:to-yellow-950 rounded-lg p-6 border">
                <h2 className="text-2xl font-bold mb-2">Submit Your Innovation</h2>
                <p className="text-muted-foreground">
                  Share your innovative project idea. Get feedback from mentors and connect with
                  potential collaborators.
                </p>
              </div>
              <InnovationForm
                onSuccess={() => {
                  setRefreshKey((prev) => prev + 1)
                  setShowForm(false)
                }}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

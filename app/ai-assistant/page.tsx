"use client"

import type React from "react"

import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bot, Send, User, Lightbulb, BookOpen, Code, Shield, Zap, Copy, ThumbsUp, ThumbsDown } from "lucide-react"

interface ChatMessage {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
  type?: "text" | "suggestion" | "code" | "resource"
}

interface QuickAction {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  prompt: string
}

const quickActions: QuickAction[] = [
  {
    id: "course-recommendation",
    title: "Course Recommendations",
    description: "Get personalized course suggestions",
    icon: <BookOpen className="h-4 w-4" />,
    prompt: "Can you recommend some courses for someone interested in web development?",
  },
  {
    id: "coding-help",
    title: "Coding Help",
    description: "Get help with programming questions",
    icon: <Code className="h-4 w-4" />,
    prompt: "I'm having trouble understanding JavaScript functions. Can you explain?",
  },
  {
    id: "cybersecurity-tips",
    title: "Cybersecurity Tips",
    description: "Learn about digital security",
    icon: <Shield className="h-4 w-4" />,
    prompt: "What are the most important cybersecurity practices I should follow?",
  },
  {
    id: "career-guidance",
    title: "Career Guidance",
    description: "ICT career path advice",
    icon: <Zap className="h-4 w-4" />,
    prompt: "What career opportunities are available in Zimbabwe's ICT sector?",
  },
]

export default function AIAssistantPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      content: `Hello ${user?.name || "there"}! I'm your AI learning assistant for the Zimbabwe ICT Portal. I'm here to help you with your ICT studies, answer questions, and provide guidance on your learning journey. How can I assist you today?`,
      sender: "ai",
      timestamp: new Date(),
      type: "text",
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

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

  const handleSendMessage = async (message: string = inputMessage) => {
    if (!message.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: message,
      sender: "user",
      timestamp: new Date(),
      type: "text",
    }

    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsTyping(true)

    try {
      // Send message to OpenAI API
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          conversationHistory: messages.slice(-10), // Send last 10 messages for context
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: data.response,
          sender: "ai",
          timestamp: new Date(),
          type: "text",
        }
        setMessages((prev) => [...prev, aiMessage])
      } else {
        throw new Error(data.error || "Failed to get AI response")
      }
    } catch (error) {
      console.error("Error sending message:", error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content:
          "I apologize, but I'm having trouble connecting to the AI service right now. Please try again in a moment.",
        sender: "ai",
        timestamp: new Date(),
        type: "text",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleQuickAction = (action: QuickAction) => {
    handleSendMessage(action.prompt)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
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
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">AI Learning Assistant</h1>
                <p className="text-xs text-muted-foreground">Your intelligent study companion</p>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="text-green-600 border-green-200">
            <div className="flex h-2 w-2 rounded-full bg-green-500 mr-2"></div>
            Online
          </Badge>
        </div>
      </header>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Quick Actions Sidebar */}
        <aside className="w-80 border-r border-border bg-card p-4">
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Quick Actions</h2>
            <p className="text-sm text-muted-foreground">Get started with common questions</p>
          </div>

          <div className="space-y-3">
            {quickActions.map((action) => (
              <Card
                key={action.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleQuickAction(action)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                      {action.icon}
                    </div>
                    <CardTitle className="text-sm">{action.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-xs">{action.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium">Pro Tip</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Be specific with your questions for better responses. For example, instead of "help with coding," try
              "explain Python loops with examples."
            </p>
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4 max-w-4xl mx-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.sender === "ai" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}

                  <div
                    className={`max-w-[70%] rounded-lg p-4 ${
                      message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted border border-border"
                    }`}
                  >
                    <div className="prose prose-sm max-w-none">
                      {message.content.split("\n").map((line, index) => {
                        if (line.startsWith("```")) {
                          return null // Handle code blocks separately
                        }
                        if (line.includes("```")) {
                          const parts = line.split("```")
                          return (
                            <div key={index}>
                              {parts.map((part, partIndex) => {
                                if (partIndex % 2 === 1) {
                                  return (
                                    <code key={partIndex} className="bg-muted px-2 py-1 rounded text-sm font-mono">
                                      {part}
                                    </code>
                                  )
                                }
                                return <span key={partIndex}>{part}</span>
                              })}
                            </div>
                          )
                        }
                        return (
                          <p key={index} className={line.trim() === "" ? "mb-2" : "mb-1"}>
                            {line}
                          </p>
                        )
                      })}
                    </div>

                    {message.sender === "ai" && (
                      <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border/50">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(message.content)}
                          className="h-6 px-2"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 px-2">
                          <ThumbsUp className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 px-2">
                          <ThumbsDown className="h-3 w-3" />
                        </Button>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    )}
                  </div>

                  {message.sender === "user" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="bg-muted border border-border rounded-lg p-4">
                    <div className="flex items-center gap-1">
                      <div className="flex space-x-1">
                        <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"></div>
                        <div
                          className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                      <span className="text-sm text-muted-foreground ml-2">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-border p-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything about ICT, programming, courses, or career advice..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1"
                />
                <Button onClick={() => handleSendMessage()} disabled={!inputMessage.trim() || isTyping}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Powered by OpenAI. AI responses are generated to assist with your learning journey.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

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
import { Bot, Send, User, Lightbulb, BookOpen, Code, Shield, Zap, Copy, ThumbsUp, ThumbsDown, Home } from "lucide-react"
import Hero from "@/components/hero"

interface ChatMessage {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
  type?: "text" | "suggestion" | "code" | "resource"
}

interface ChatConversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: ChatMessage[]
  _count: {
    messages: number
  }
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
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showConversations, setShowConversations] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Load conversations on mount
  useEffect(() => {
    if (user) {
      loadConversations()
    }
  }, [user])

  const loadConversations = async () => {
    try {
      const response = await fetch("/api/chat/conversations")
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
      }
    } catch (error) {
      console.error("Error loading conversations:", error)
    }
  }

  const startNewConversation = () => {
    setCurrentConversationId(null)
    setMessages([])
    setShowConversations(false)
  }

  const loadConversation = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/chat/conversations/${conversationId}`)
      if (response.ok) {
        const data = await response.json()
        const conversation = data.conversation
        setMessages(conversation.messages || [])
        setCurrentConversationId(conversationId)
        setShowConversations(false)
      }
    } catch (error) {
      console.error("Error loading conversation:", error)
    }
  }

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
      const requestBody: { message: string; conversationId?: string } = { message }
      if (currentConversationId) {
        requestBody.conversationId = currentConversationId
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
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

        // Update conversation ID if this is a new conversation
        if (data.conversationId && !currentConversationId) {
          setCurrentConversationId(data.conversationId)
          // Reload conversations to include the new one
          loadConversations()
        }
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
      <Hero
        title={<>AI Learning Assistant</>}
        subtitle="Your intelligent study companion for ICT learning and career guidance."
        ctas={[{ label: "Start Learning", variant: "gradient", onClick: () => handleSendMessage("Help me get started with ICT learning") }]}
      />

      <div className="p-4">
        {/* Return Home Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(user?.role === 'admin' ? '/admin' : user?.role === 'educator' ? '/educator' : '/dashboard')}
          className="gap-2 mb-4"
        >
          <Home className="h-4 w-4" />
          Return Home
        </Button>
      </div>

      <div className="flex h-[calc(100vh-8rem)]">
        {/* Sidebar */}
        <aside className="w-80 border-r border-border bg-card p-4">
          {/* Conversation Management */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Conversations</h2>
              <Button size="sm" onClick={startNewConversation}>
                New Chat
              </Button>
            </div>

            {conversations.length > 0 && (
              <div className="space-y-2 mb-6">
                {conversations.slice(0, 5).map((conversation) => (
                  <Card
                    key={conversation.id}
                    className={`cursor-pointer hover:shadow-md transition-shadow ${currentConversationId === conversation.id ? "ring-2 ring-primary" : ""
                      }`}
                    onClick={() => loadConversation(conversation.id)}
                  >
                    <CardContent className="p-3">
                      <div className="text-sm font-medium truncate">{conversation.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(conversation.updatedAt).toLocaleDateString()} • {conversation._count.messages} messages
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
            <p className="text-sm text-muted-foreground">Get started with common questions</p>
          </div>

          <div className="space-y-3">
            {quickActions.map((action) => {
              // Select appropriate image based on action type
              const getActionImage = (action: QuickAction) => {
                if (action.title.toLowerCase().includes('python') || action.title.toLowerCase().includes('programming') || action.title.toLowerCase().includes('coding')) {
                  return '/python-programming-course.png'
                } else if (action.title.toLowerCase().includes('web') || action.title.toLowerCase().includes('html') || action.title.toLowerCase().includes('css')) {
                  return '/web-development-html-css.jpg'
                } else if (action.title.toLowerCase().includes('mobile') || action.title.toLowerCase().includes('app')) {
                  return '/mobile-app-development.png'
                } else if (action.title.toLowerCase().includes('cybersecurity') || action.title.toLowerCase().includes('security')) {
                  return '/cybersecurity-fundamentals.jpg'
                } else if (action.title.toLowerCase().includes('data') || action.title.toLowerCase().includes('excel') || action.title.toLowerCase().includes('analysis')) {
                  return '/excel-data-analysis.jpg'
                } else if (action.title.toLowerCase().includes('digital') || action.title.toLowerCase().includes('literacy')) {
                  return '/digital-literacy-course.jpg'
                } else if (action.title.toLowerCase().includes('training') || action.title.toLowerCase().includes('skills')) {
                  return '/digital-skills-training.jpg'
                } else {
                  return '/placeholder.jpg'
                }
              }

              return (
                <Card
                  key={action.id}
                  className="cursor-pointer ui-shadow-elevated hover:scale-[1.02] transition-all duration-200 overflow-hidden"
                  onClick={() => handleQuickAction(action)}
                >
                  <div className="relative h-20 overflow-hidden">
                    <img
                      src={getActionImage(action)}
                      alt={action.title}
                      className="w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20"></div>
                  </div>
                  <CardHeader className="pb-2 relative z-10">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                        {action.icon}
                      </div>
                      <CardTitle className="text-sm">{action.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 relative z-10">
                    <CardDescription className="text-xs">{action.description}</CardDescription>
                  </CardContent>
                </Card>
              )
            })}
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
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <Bot className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Hello {user?.name || "there"}!</h3>
                  <p className="text-muted-foreground mb-4">
                    I'm your AI learning assistant for the Zimbabwe ICT Portal. I'm here to help you with your ICT studies, answer questions, and provide guidance on your learning journey.
                  </p>
                  <p className="text-sm text-muted-foreground">How can I assist you today?</p>
                </div>
              )}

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
                    className={`max-w-[70%] rounded-lg p-4 ${message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted border border-border"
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

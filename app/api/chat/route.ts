import { type NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { serverConfig } from "@/lib/config"
import { z } from "zod"

const openai = new OpenAI({
  apiKey: serverConfig.openAiApiKey,
})

// Validation schema for chat messages
const chatSchema = z.object({
  message: z.string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2000 characters)")
    .trim(),
  conversationId: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!serverConfig.openAiApiKey) {
      return NextResponse.json(
        {
          response:
            "I'm temporarily unable to reach the AI service. Please set OPENAI_API_KEY in your .env.local to enable responses.",
        },
        { status: 200 },
      )
    }

    const body = await request.json()
    const parsed = chatSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({
        error: "Validation failed",
        details: parsed.error.flatten()
      }, { status: 400 })
    }

    const { message, conversationId } = parsed.data

    // Get or create conversation
    let conversation
    if (conversationId) {
      conversation = await prisma.chatConversation.findFirst({
        where: {
          id: conversationId,
          userId: session.user.id
        },
        include: {
          messages: {
            orderBy: { timestamp: "asc" }
          }
        }
      })
    }

    if (!conversation) {
      // Create new conversation
      conversation = await prisma.chatConversation.create({
        data: {
          userId: session.user.id,
          title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
        },
        include: {
          messages: true
        }
      })
    }

    // Enhanced system prompt with user context
    const userRole = (session.user as any).role || "STUDENT"
    const systemPrompt = `You are an AI learning assistant for the Zimbabwe ICT Portal, designed to help users with their digital literacy and ICT education journey. 

User Context:
- Role: ${userRole}
- Name: ${session.user.name || "User"}

Your role is to:
1. Provide helpful, accurate information about ICT topics, programming, cybersecurity, and digital skills
2. Recommend appropriate learning resources and courses based on user's role and experience level
3. Offer career guidance in Zimbabwe's ICT sector with practical advice
4. Explain technical concepts in simple, understandable terms
5. Encourage continuous learning and skill development
6. Remember previous conversation context to provide more personalized assistance

Context about Zimbabwe's ICT landscape:
- Focus on practical skills that are in demand locally
- Consider the local job market and opportunities
- Emphasize affordable and accessible learning resources
- Support both beginners and advanced learners
- Consider the user's role (${userRole}) when giving advice

Keep responses concise, practical, and encouraging. Use examples relevant to the Zimbabwean context when possible. If this is a continuing conversation, reference previous topics when relevant.`

    // Prepare conversation history for OpenAI (last 20 messages for context)
    const recentMessages = conversation.messages.slice(-20)
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...recentMessages.map((msg: any) => ({
        role: msg.role === "user" ? ("user" as const) : ("assistant" as const),
        content: msg.content,
      })),
      { role: "user" as const, content: message },
    ]

    const completion = await openai.chat.completions.create({
      model: serverConfig.openAiModel,
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
    })

    const aiResponse =
      completion.choices[0]?.message?.content ||
      "I apologize, but I encountered an issue generating a response. Please try again."

    // Save both user message and AI response to database
    await prisma.chatMessage.createMany({
      data: [
        {
          conversationId: conversation.id,
          role: "user",
          content: message,
        },
        {
          conversationId: conversation.id,
          role: "assistant",
          content: aiResponse,
          metadata: {
            model: serverConfig.openAiModel,
            tokens: completion.usage?.total_tokens || 0,
            timestamp: new Date().toISOString()
          }
        }
      ]
    })

    // Update conversation title if this is the first message
    if (conversation.messages.length === 0) {
      await prisma.chatConversation.update({
        where: { id: conversation.id },
        data: {
          title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({
      response: aiResponse,
      conversationId: conversation.id
    })
  } catch (error) {
    console.error("OpenAI API error:", error)
    return NextResponse.json(
      {
        response:
          "I'm having trouble connecting to the AI service right now. Please try again later or contact the administrator.",
      },
      { status: 200 },
    )
  }
}

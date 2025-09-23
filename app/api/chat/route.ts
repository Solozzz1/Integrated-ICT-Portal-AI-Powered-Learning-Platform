import { type NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"
import { serverConfig } from "@/lib/config"

const openai = new OpenAI({
  apiKey: serverConfig.openAiApiKey,
})

export async function POST(request: NextRequest) {
  try {
    if (!serverConfig.openAiApiKey) {
      return NextResponse.json(
        {
          response:
            "I'm temporarily unable to reach the AI service. Please set OPENAI_API_KEY in your .env.local to enable responses.",
        },
        { status: 200 },
      )
    }

    const { message, conversationHistory } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    // System prompt for the Zimbabwe ICT Portal AI Assistant
    const systemPrompt = `You are an AI learning assistant for the Zimbabwe ICT Portal, designed to help users with their digital literacy and ICT education journey. Your role is to:

1. Provide helpful, accurate information about ICT topics, programming, cybersecurity, and digital skills
2. Recommend appropriate learning resources and courses
3. Offer career guidance in Zimbabwe's ICT sector
4. Explain technical concepts in simple, understandable terms
5. Encourage continuous learning and skill development

Context about Zimbabwe's ICT landscape:
- Focus on practical skills that are in demand locally
- Consider the local job market and opportunities
- Emphasize affordable and accessible learning resources
- Support both beginners and advanced learners

Keep responses concise, practical, and encouraging. Use examples relevant to the Zimbabwean context when possible.`

    // Prepare conversation history for OpenAI
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...conversationHistory.map((msg: any) => ({
        role: msg.sender === "user" ? ("user" as const) : ("assistant" as const),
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

    return NextResponse.json({ response: aiResponse })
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

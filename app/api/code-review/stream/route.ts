import type { NextRequest } from "next/server"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"
import { getModelById } from "@/lib/ai/models"

export async function POST(request: NextRequest) {
  try {
    const { code, modelId } = await request.json()

    if (!code || !modelId) {
      return new Response("Code and model ID are required", { status: 400 })
    }

    const model = getModelById(modelId)
    if (!model) {
      return new Response("Invalid model ID", { status: 400 })
    }

    const aiModel = model.provider === "groq" ? groq(modelId) : openai(modelId)

    const result = streamText({
      model: aiModel,
      system: `You are a senior software engineer providing real-time code review feedback. 
Analyze the code as you read it and provide immediate, actionable insights about:
- Code quality and best practices
- Potential bugs or issues
- Performance optimizations
- Security considerations
- Maintainability improvements

Be specific, constructive, and provide examples when possible.`,
      prompt: `Provide real-time code review for:\n\n${code}`,
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error("Streaming code review error:", error)
    return new Response("Failed to stream code review", { status: 500 })
  }
}

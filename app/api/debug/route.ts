import { type NextRequest, NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { getModelById } from "@/lib/ai/models"

export async function POST(request: NextRequest) {
  try {
    const { code, modelId } = await request.json()

    if (!code || !modelId) {
      return NextResponse.json({ error: "Code and model ID are required" }, { status: 400 })
    }

    const model = getModelById(modelId)
    if (!model) {
      return NextResponse.json({ error: "Invalid model ID" }, { status: 400 })
    }

    if (model.provider === "openai" && !process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OpenAI API key not configured" }, { status: 500 })
    }

    if (model.provider === "groq" && !process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "Groq API key not configured" }, { status: 500 })
    }

    const aiModel = model.provider === "groq" ? groq(modelId) : openai(modelId)

    const systemPrompt = `You are an expert debugging assistant and test engineer. Analyze code to find bugs, suggest fixes, and generate comprehensive test cases.

Return ONLY valid JSON with this exact structure:
{
  "issues": [
    {
      "type": "bug" | "logic" | "performance" | "security" | "style",
      "severity": "critical" | "high" | "medium" | "low",
      "line": number,
      "message": string,
      "suggestion": string,
      "confidence": number (0-100)
    }
  ],
  "fixes": [
    {
      "issue": string,
      "solution": string,
      "code": string,
      "confidence": number (0-100)
    }
  ],
  "testCases": [
    {
      "name": string,
      "type": "unit" | "integration" | "edge-case" | "error-handling",
      "code": string,
      "description": string
    }
  ],
  "summary": string
}`

    const debugPrompt = `Debug this code and generate comprehensive test cases:

\`\`\`
${code}
\`\`\`

Focus on:
1. BUGS: Logic errors, null pointer exceptions, off-by-one errors, race conditions
2. FIXES: Provide working code solutions for each issue found
3. TEST CASES: Generate unit tests, edge cases, error handling tests, and integration tests
4. Be thorough but precise - only flag real issues, not style preferences`

    const startTime = Date.now()

    const { text } = await generateText({
      model: aiModel,
      system: systemPrompt,
      prompt: debugPrompt,
      temperature: 0.1,
      maxTokens: 4000,
    })

    let analysis
    try {
      let cleanedText = text.trim()

      if (cleanedText.startsWith("```json")) {
        cleanedText = cleanedText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
      } else if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.replace(/^```\s*/, "").replace(/\s*```$/, "")
      }

      analysis = JSON.parse(cleanedText)
    } catch (parseError) {
      console.error("[v0] Debug parsing error:", parseError)

      analysis = {
        issues: [
          {
            type: "parsing",
            severity: "high",
            line: 1,
            message: "AI response could not be parsed. Please try again.",
            suggestion: "Use a different model or simplify the code.",
            confidence: 100,
          },
        ],
        fixes: [],
        testCases: [],
        summary: "Debug analysis failed due to response parsing error.",
      }
    }

    analysis.metadata = {
      modelUsed: model.name,
      provider: model.provider,
      timestamp: new Date().toISOString(),
      processingTime: Date.now() - startTime,
      codeLength: code.length,
    }

    return NextResponse.json(analysis)
  } catch (error) {
    console.error("[v0] Debug error:", error)
    return NextResponse.json({ error: "Failed to debug code" }, { status: 500 })
  }
}

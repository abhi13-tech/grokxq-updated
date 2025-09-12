import { type NextRequest, NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { getModelById } from "@/lib/ai/models"

export async function POST(request: NextRequest) {
  try {
    const {
      code,
      modelId,
      refactorType = "modernize",
      targetFramework,
      preserveLogic = true,
      optimizeFor = "readability",
    } = await request.json()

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

    const systemPrompt = `You are an expert software architect with deep knowledge of modern development patterns and best practices.

REFACTORING PRINCIPLES:
1. NEVER change functionality - preserve all business logic exactly
2. Improve code quality through proven patterns
3. Optimize for the specified criteria (${optimizeFor})
4. Provide detailed explanations for all changes
5. Assess risks and provide testing recommendations

Return ONLY valid JSON with this exact structure:
{
  "refactoredCode": string,
  "changes": [
    {
      "type": "modernization" | "performance" | "readability" | "structure" | "security",
      "description": string,
      "beforeSnippet": string,
      "afterSnippet": string,
      "impact": "high" | "medium" | "low",
      "reasoning": string
    }
  ],
  "metrics": {
    "linesReduced": number,
    "complexityImprovement": number,
    "performanceGain": number,
    "maintainabilityScore": number
  },
  "recommendations": [
    {
      "category": string,
      "suggestion": string,
      "priority": "high" | "medium" | "low"
    }
  ],
  "summary": string,
  "riskAssessment": {
    "level": "low" | "medium" | "high",
    "concerns": string[],
    "testingRecommendations": string[]
  }
}`

    const refactorPrompt = `Refactor this code with extreme precision:

ORIGINAL CODE:
\`\`\`
${code}
\`\`\`

REQUIREMENTS:
- Refactor Type: ${refactorType}
- Target Framework: ${targetFramework || "modern JavaScript/TypeScript"}
- Preserve Logic: ${preserveLogic ? "YES - maintain exact functionality" : "NO - may optimize logic"}
- Optimize For: ${optimizeFor}

SPECIFIC GOALS:
${refactorType === "modernize" ? "- Use modern syntax and patterns\n- Implement current best practices\n- Improve type safety" : ""}
${refactorType === "performance" ? "- Optimize algorithms and data structures\n- Reduce computational complexity\n- Minimize memory usage" : ""}
${refactorType === "security" ? "- Fix security vulnerabilities\n- Implement secure coding practices\n- Add input validation" : ""}

Apply only necessary changes that provide clear benefits. Avoid over-engineering.`

    const startTime = Date.now()

    const { text } = await generateText({
      model: aiModel,
      system: systemPrompt,
      prompt: refactorPrompt,
      temperature: 0.2, // Slightly higher for creative solutions but still controlled
      maxTokens: 6000, // More tokens for complete refactored code
    })

    let refactorResult
    try {
      let cleanedText = text.trim()

      // Remove markdown code blocks if present
      if (cleanedText.startsWith("```json")) {
        cleanedText = cleanedText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
      } else if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.replace(/^```\s*/, "").replace(/\s*```$/, "")
      }

      console.log("[v0] Parsing refactor response, cleaned text length:", cleanedText.length)
      refactorResult = JSON.parse(cleanedText)
    } catch (parseError) {
      console.error("[v0] Failed to parse refactor response:", parseError)
      console.error("[v0] Raw response:", text.substring(0, 500) + "...")

      refactorResult = {
        refactoredCode: code, // Return original code as fallback
        changes: [],
        metrics: {
          linesReduced: 0,
          complexityImprovement: 0,
          performanceGain: 0,
          maintainabilityScore: 50,
        },
        recommendations: [
          {
            category: "parsing",
            suggestion: "AI response could not be parsed. Please try again with a different model.",
            priority: "high",
          },
        ],
        summary: "Refactoring failed due to response parsing error.",
        riskAssessment: {
          level: "high",
          concerns: ["Response parsing failed"],
          testingRecommendations: ["Manual code review required"],
        },
      }
    }

    refactorResult.metadata = {
      modelUsed: model.name,
      provider: model.provider,
      refactorType,
      targetFramework,
      optimizeFor,
      preserveLogic,
      timestamp: new Date().toISOString(),
      processingTime: Date.now() - startTime,
      originalCodeLength: code.length,
      refactoredCodeLength: refactorResult.refactoredCode?.length || 0,
    }

    return NextResponse.json(refactorResult)
  } catch (error) {
    console.error("[v0] Refactoring error:", error)
    return NextResponse.json({ error: "Failed to refactor code" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { getModelById } from "@/lib/ai/models"

export async function POST(request: NextRequest) {
  try {
    const { code, modelId, analysisType = "comprehensive" } = await request.json()

    console.log("[v0] Code review request received for model:", modelId)

    if (!code || !modelId) {
      return NextResponse.json({ error: "Code and model ID are required" }, { status: 400 })
    }

    const model = getModelById(modelId)
    if (!model) {
      return NextResponse.json({ error: "Invalid model ID" }, { status: 400 })
    }

    if (model.provider === "openai" && !process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error: "OpenAI API key not configured. Please add OPENAI_API_KEY to environment variables.",
        },
        { status: 500 },
      )
    }

    if (model.provider === "groq" && !process.env.GROQ_API_KEY) {
      return NextResponse.json(
        {
          error: "Groq API key not configured. Please add GROQ_API_KEY to environment variables.",
        },
        { status: 500 },
      )
    }

    console.log("[v0] Using provider:", model.provider, "for model:", model.name)

    const aiModel = model.provider === "groq" ? groq(modelId) : openai(modelId)

    const systemPrompt = `You are a senior software engineer with 15+ years of experience in code review, debugging, and security auditing.

CRITICAL INSTRUCTIONS:
1. Analyze code with extreme precision - avoid false positives
2. Only flag actual issues, not stylistic preferences
3. Provide specific line numbers and concrete solutions
4. Rate severity accurately: critical = exploitable vulnerabilities only
5. For debug analysis: Focus on runtime errors, logic bugs, and test case generation

Return ONLY valid JSON with this exact structure:
{
  "overallScore": number (0-100),
  "issues": [
    {
      "type": "bug" | "performance" | "security" | "style" | "maintainability" | "logic" | "runtime",
      "severity": "critical" | "high" | "medium" | "low",
      "line": number,
      "message": string,
      "suggestion": string,
      "confidence": number (0-100),
      "debugInfo": string (optional - for debug analysis only)
    }
  ],
  "metrics": {
    "complexity": number (0-100),
    "maintainability": number (0-100),
    "performance": number (0-100),
    "security": number (0-100),
    "testability": number (0-100)
  },
  "suggestions": [
    {
      "category": string,
      "description": string,
      "impact": "high" | "medium" | "low",
      "effort": "low" | "medium" | "high"
    }
  ],
  "testCases": [
    {
      "name": string,
      "type": "unit" | "integration" | "edge-case" | "error-handling",
      "code": string,
      "description": string
    }
  ] (only for debug analysis),
  "summary": string
}`

    let analysisPrompt = `Perform a ${analysisType} code review of this code:\n\n\`\`\`\n${code}\n\`\`\``

    if (analysisType === "debug") {
      analysisPrompt += `\n\nDEBUG ANALYSIS FOCUS:
- Runtime errors and exceptions
- Logic bugs and edge cases
- Null pointer dereferences
- Array bounds issues
- Race conditions and concurrency bugs
- Memory leaks and resource management
- Generate comprehensive test cases for all scenarios
- Provide debugging strategies and breakpoint suggestions`
    } else if (analysisType === "security") {
      analysisPrompt += `\n\nSECURITY ANALYSIS FOCUS:
- SQL injection vulnerabilities
- XSS and CSRF attacks
- Authentication and authorization flaws
- Input validation issues
- Cryptographic weaknesses
- Data exposure risks`
    } else if (analysisType === "comprehensive") {
      analysisPrompt += `\n\nCOMPREHENSIVE ANALYSIS FOCUS:
- All bug types and security issues
- Performance bottlenecks
- Code maintainability
- Best practices adherence
- Architecture and design patterns`
    } else {
      analysisPrompt += `\n\nQUICK ANALYSIS FOCUS:
- Critical bugs and security flaws only
- Major performance issues
- Immediate fixes needed`
    }

    const startTime = Date.now()

    const { text } = await generateText({
      model: aiModel,
      system: systemPrompt,
      prompt: analysisPrompt,
      temperature: 0.1, // Lower temperature for more consistent results
      maxTokens: 4000, // Ensure complete responses
    })

    let analysis
    try {
      let cleanedText = text.trim()

      if (cleanedText.startsWith("```json")) {
        cleanedText = cleanedText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
      } else if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.replace(/^```\s*/, "").replace(/\s*```$/, "")
      }

      console.log("[v0] Parsing code review response, cleaned text length:", cleanedText.length)
      analysis = JSON.parse(cleanedText)
    } catch (parseError) {
      console.error("[v0] Code review error:", parseError)
      console.error("[v0] Raw response:", text.substring(0, 500) + "...")

      analysis = {
        overallScore: 50,
        issues: [
          {
            type: "parsing",
            severity: "high",
            line: 1,
            message: "AI response could not be parsed. Please try again with a different model.",
            suggestion: "Use a different AI model or simplify the code for analysis.",
            confidence: 100,
          },
        ],
        metrics: {
          complexity: 50,
          maintainability: 50,
          performance: 50,
          security: 50,
          testability: 50,
        },
        suggestions: [
          {
            category: "parsing",
            description: "Response parsing failed - try a different model",
            impact: "high",
            effort: "low",
          },
        ],
        summary: "Code review failed due to response parsing error.",
      }
    }

    analysis.metadata = {
      modelUsed: model.name,
      provider: model.provider,
      analysisType,
      timestamp: new Date().toISOString(),
      processingTime: Date.now() - startTime,
      codeLength: code.length,
    }

    console.log("[v0] Code review completed successfully in", Date.now() - startTime, "ms")
    return NextResponse.json(analysis)
  } catch (error) {
    console.error("[v0] Code review error:", error)
    return NextResponse.json({ error: "Failed to analyze code" }, { status: 500 })
  }
}

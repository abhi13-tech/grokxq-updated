import { type NextRequest, NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { getModelById } from "@/lib/ai/models"

export async function POST(request: NextRequest) {
  try {
    const {
      code,
      task,
      models, // Array of model IDs to compare
      systemPrompt,
      includeMetrics = true,
    } = await request.json()

    console.log("[v0] Model comparison request for models:", models)

    if (!code || !task || !models || models.length < 2) {
      return NextResponse.json(
        {
          error: "Code, task, and at least 2 models are required",
        },
        { status: 400 },
      )
    }

    const selectedModels = models.map((id: string) => getModelById(id)).filter(Boolean)
    const hasOpenAI = selectedModels.some((m) => m.provider === "openai")
    const hasGroq = selectedModels.some((m) => m.provider === "groq")

    if (hasOpenAI && !process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error: "OpenAI API key required for selected models. Please add OPENAI_API_KEY to environment variables.",
        },
        { status: 500 },
      )
    }

    if (hasGroq && !process.env.GROQ_API_KEY) {
      return NextResponse.json(
        {
          error: "Groq API key required for selected models. Please add GROQ_API_KEY to environment variables.",
        },
        { status: 500 },
      )
    }

    const startTime = Date.now()

    const enhancedSystemPrompt =
      systemPrompt ||
      `You are an expert software engineer with deep knowledge of ${task}.

TASK: ${task}

INSTRUCTIONS:
- Provide precise, actionable analysis
- Focus on practical solutions and real issues
- Be specific about line numbers and code sections
- Avoid generic advice - give concrete recommendations
- Rate confidence in your analysis (0-100%)

Analyze the code thoroughly and provide detailed insights.`

    // Run all models in parallel
    const modelPromises = models.map(async (modelId: string) => {
      const model = getModelById(modelId)
      if (!model) {
        throw new Error(`Invalid model ID: ${modelId}`)
      }

      const aiModel = model.provider === "groq" ? groq(modelId) : openai(modelId)
      const modelStartTime = Date.now()

      try {
        const { text, usage } = await generateText({
          model: aiModel,
          system: enhancedSystemPrompt,
          prompt: `Code to analyze:

\`\`\`
${code}
\`\`\`

Task: ${task}

Provide a comprehensive analysis focusing on accuracy and actionable insights.`,
          temperature: model.provider === "openai" ? 0.1 : 0.2, // OpenAI models work better with lower temp
          maxTokens: model.contextLength > 100000 ? 4000 : 2000, // Adjust based on model capacity
        })

        const processingTime = Date.now() - modelStartTime

        return {
          modelId,
          modelName: model.name,
          provider: model.provider,
          result: text,
          processingTime,
          usage: usage || null,
          success: true,
          timestamp: new Date().toISOString(),
          modelCapabilities: model.capabilities,
          modelSpeed: model.speed,
        }
      } catch (error) {
        return {
          modelId,
          modelName: model.name,
          provider: model.provider,
          result: null,
          error: error instanceof Error ? error.message : "Unknown error",
          processingTime: Date.now() - modelStartTime,
          success: false,
          timestamp: new Date().toISOString(),
        }
      }
    })

    const results = await Promise.all(modelPromises)
    const totalTime = Date.now() - startTime

    // Generate comparison analysis
    const successfulResults = results.filter((r) => r.success)
    let comparison = null

    if (successfulResults.length >= 2 && includeMetrics) {
      const bestModel =
        successfulResults.find((r) => r.modelName.includes("GPT-4o")) ||
        successfulResults.find((r) => r.modelName.includes("70B")) ||
        successfulResults[0]

      const comparisonModel = getModelById(bestModel.modelId)
      const aiModel = comparisonModel?.provider === "groq" ? groq(bestModel.modelId) : openai(bestModel.modelId)

      try {
        const comparisonPrompt = `Analyze and compare these AI model outputs for the task "${task}":

${successfulResults
  .map(
    (result, index) =>
      `=== MODEL ${index + 1}: ${result.modelName} (${result.provider}) ===
Processing Time: ${result.processingTime}ms
Capabilities: ${result.modelCapabilities?.join(", ")}
Output:
${result.result}
`,
  )
  .join("\n")}

Provide a detailed JSON comparison focusing on ACCURACY and PRACTICAL VALUE:

{
  "summary": "Objective comparison summary focusing on which model provided the most accurate and actionable insights",
  "strengths": {
    "modelId": ["specific strengths with examples"]
  },
  "weaknesses": {
    "modelId": ["specific weaknesses with examples"]
  },
  "accuracy": {
    "modelId": "score 0-100 based on correctness of analysis"
  },
  "completeness": {
    "modelId": "score 0-100 based on thoroughness"
  },
  "clarity": {
    "modelId": "score 0-100 based on explanation quality"
  },
  "actionability": {
    "modelId": "score 0-100 based on practical value of suggestions"
  },
  "recommendation": {
    "bestOverall": "modelId with highest combined score",
    "bestForSpeed": "modelId with best speed/quality ratio",
    "bestForAccuracy": "modelId with most accurate analysis",
    "bestForComplexTasks": "modelId best suited for complex analysis",
    "reasoning": "detailed explanation of recommendations"
  },
  "similarities": ["common accurate points between models"],
  "differences": ["key differences in analysis approach and accuracy"],
  "confidenceScores": {
    "modelId": "confidence in this model's analysis (0-100)"
  }
}`

        const { text: comparisonText } = await generateText({
          model: aiModel!,
          system:
            "You are an expert AI model evaluator with deep technical knowledge. Provide objective, detailed comparisons focusing on accuracy and practical value.",
          prompt: comparisonPrompt,
          temperature: 0.1, // Very low temperature for consistent evaluation
          maxTokens: 3000,
        })

        try {
          let cleanedText = comparisonText.trim()

          if (cleanedText.startsWith("```json")) {
            cleanedText = cleanedText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
          } else if (cleanedText.startsWith("```")) {
            cleanedText = cleanedText.replace(/^```\s*/, "").replace(/\s*```$/, "")
          }

          comparison = JSON.parse(cleanedText)
        } catch (parseError) {
          console.error("[v0] Failed to parse comparison JSON:", parseError)
          comparison = {
            summary: "Detailed comparison analysis failed to parse, but basic metrics are available",
            error: "JSON parsing failed",
            basicMetrics: {
              fastestModel: results.reduce((prev, curr) =>
                curr.success && curr.processingTime < prev.processingTime ? curr : prev,
              ).modelId,
              slowestModel: results.reduce((prev, curr) =>
                curr.success && curr.processingTime > prev.processingTime ? curr : prev,
              ).modelId,
            },
          }
        }
      } catch (error) {
        console.error("[v0] Comparison generation failed:", error)
        comparison = {
          summary: "Comparison analysis failed, but basic metrics are available",
          error: "Failed to generate detailed comparison",
          basicMetrics: {
            fastestModel: results.reduce((prev, curr) =>
              curr.success && curr.processingTime < prev.processingTime ? curr : prev,
            ).modelId,
            slowestModel: results.reduce((prev, curr) =>
              curr.success && curr.processingTime > prev.processingTime ? curr : prev,
            ).modelId,
          },
        }
      }
    }

    console.log("[v0] Model comparison completed successfully")
    return NextResponse.json({
      results,
      comparison,
      metadata: {
        task,
        totalProcessingTime: totalTime,
        modelsCompared: models.length,
        successfulModels: successfulResults.length,
        failedModels: results.length - successfulResults.length,
        timestamp: new Date().toISOString(),
        averageProcessingTime:
          successfulResults.length > 0
            ? Math.round(successfulResults.reduce((sum, r) => sum + r.processingTime, 0) / successfulResults.length)
            : 0,
        codeLength: code.length,
      },
    })
  } catch (error) {
    console.error("[v0] Model comparison error:", error)
    return NextResponse.json({ error: "Failed to compare models" }, { status: 500 })
  }
}

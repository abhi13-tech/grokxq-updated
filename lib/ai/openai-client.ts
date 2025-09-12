import { openai } from "@ai-sdk/openai"
import { generateText, streamText } from "ai"

export class OpenAIClient {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      console.warn("[v0] OpenAI API key not found in environment variables")
    } else {
      console.log("[v0] OpenAI client initialized successfully")
    }
  }

  async analyzeCode(code: string, modelId = "gpt-4o-mini") {
    console.log("[v0] Starting OpenAI code analysis with model:", modelId)

    const { text } = await generateText({
      model: openai(modelId),
      system: `You are an expert code reviewer. Analyze the provided code for:
1. Bugs and potential issues
2. Performance optimizations
3. Security vulnerabilities
4. Code quality and best practices
5. Maintainability improvements

Provide a detailed JSON response with scores (0-100) and specific recommendations.`,
      prompt: `Analyze this code:\n\n${code}`,
    })

    console.log("[v0] OpenAI analysis completed successfully")
    return JSON.parse(text)
  }

  async generateRefactoring(code: string, modelId = "gpt-4o") {
    const { text } = await generateText({
      model: openai(modelId),
      system: `You are an expert software engineer specializing in code refactoring. 
Transform the provided code to be more maintainable, efficient, and follow best practices.
Provide both the refactored code and detailed explanations of changes.`,
      prompt: `Refactor this code:\n\n${code}`,
    })

    return JSON.parse(text)
  }

  async streamCodeReview(code: string, modelId = "gpt-4o-mini") {
    return streamText({
      model: openai(modelId),
      system: `You are a senior code reviewer. Provide real-time feedback on code quality, 
potential issues, and improvement suggestions. Be specific and actionable.`,
      prompt: `Review this code:\n\n${code}`,
    })
  }

  async compareWithGroq(code: string, task: string, openaiModel: string, groqModel: string) {
    const [openaiResult, groqResult] = await Promise.all([
      this.analyzeWithModel(code, task, openaiModel),
      // We'll call Groq client here
    ])

    return {
      openai: openaiResult,
      groq: groqResult,
      comparison: this.generateComparison(openaiResult, groqResult),
    }
  }

  private async analyzeWithModel(code: string, task: string, modelId: string) {
    const { text } = await generateText({
      model: openai(modelId),
      system: `You are an AI code assistant. Perform the requested task: ${task}`,
      prompt: `Code to analyze:\n\n${code}`,
    })

    return {
      model: modelId,
      provider: "openai",
      result: text,
      timestamp: new Date().toISOString(),
    }
  }

  private generateComparison(openaiResult: any, groqResult: any) {
    return {
      similarities: [],
      differences: [],
      recommendation: "",
      confidence: 0,
    }
  }
}

export const openaiClient = new OpenAIClient()

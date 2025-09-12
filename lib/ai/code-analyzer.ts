import { generateObject, generateText } from "ai"
import { groq } from "./groq-client"
import { z } from "zod"

// Schema for code analysis results
const CodeAnalysisSchema = z.object({
  security: z.object({
    score: z.number().min(0).max(100),
    issues: z.array(
      z.object({
        type: z.string(),
        severity: z.enum(["low", "medium", "high", "critical"]),
        line: z.number().optional(),
        description: z.string(),
        suggestion: z.string(),
      }),
    ),
  }),
  performance: z.object({
    score: z.number().min(0).max(100),
    issues: z.array(
      z.object({
        type: z.string(),
        severity: z.enum(["low", "medium", "high"]),
        line: z.number().optional(),
        description: z.string(),
        suggestion: z.string(),
      }),
    ),
  }),
  quality: z.object({
    score: z.number().min(0).max(100),
    issues: z.array(
      z.object({
        type: z.string(),
        severity: z.enum(["low", "medium", "high"]),
        line: z.number().optional(),
        description: z.string(),
        suggestion: z.string(),
      }),
    ),
  }),
  suggestions: z.array(
    z.object({
      type: z.string(),
      priority: z.enum(["low", "medium", "high"]),
      description: z.string(),
      implementation: z.string(),
    }),
  ),
  summary: z.object({
    overallScore: z.number().min(0).max(100),
    linesAnalyzed: z.number(),
    totalIssues: z.number(),
    criticalIssues: z.number(),
  }),
})

export type CodeAnalysis = z.infer<typeof CodeAnalysisSchema>

export async function analyzeCode(code: string, language: string): Promise<CodeAnalysis> {
  const prompt = `
    You are an expert code reviewer with deep knowledge of ${language} best practices, security vulnerabilities, and performance optimization.
    
    Analyze the following ${language} code with extreme precision:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    CRITICAL REQUIREMENTS:
    1. SECURITY: Identify actual vulnerabilities (SQL injection, XSS, CSRF, authentication flaws, data exposure)
    2. PERFORMANCE: Find real bottlenecks (O(n²) algorithms, memory leaks, inefficient queries, blocking operations)
    3. QUALITY: Assess maintainability (code smells, SOLID violations, naming conventions, complexity)
    
    For each issue:
    - Be specific about the exact problem
    - Reference actual line numbers when possible
    - Provide concrete, actionable solutions
    - Rate severity accurately (critical = exploitable security flaws)
    
    Scoring criteria:
    - 90-100: Production-ready, minimal issues
    - 70-89: Good with minor improvements needed
    - 50-69: Moderate issues requiring attention
    - 30-49: Significant problems, refactoring needed
    - 0-29: Critical issues, major security/performance flaws
    
    Be precise and accurate - avoid false positives.
  `

  try {
    const result = await generateObject({
      model: groq("llama-3.1-70b-versatile"),
      schema: CodeAnalysisSchema,
      prompt,
      temperature: 0.1, // Lower temperature for more consistent results
    })

    return result.object
  } catch (error) {
    console.error("Code analysis failed:", error)
    throw new Error("Code analysis service unavailable")
  }
}

export async function generateCodeSuggestions(code: string, language: string): Promise<string[]> {
  const prompt = `
    As a senior ${language} developer, provide exactly 5 specific, actionable improvements for this code:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Focus on:
    1. Most impactful performance optimizations
    2. Critical security improvements
    3. Code maintainability enhancements
    4. Best practice implementations
    5. Error handling improvements
    
    Format each suggestion as:
    "• [Category]: [Specific action] - [Brief explanation]"
    
    Example: "• Performance: Replace nested loops with Map lookup - Reduces O(n²) to O(n) complexity"
  `

  try {
    const result = await generateText({
      model: groq("llama-3.1-70b-versatile"), // Use more capable model for better suggestions
      prompt,
      temperature: 0.2,
    })

    return result.text
      .split("\n")
      .filter((line) => line.trim().startsWith("•"))
      .slice(0, 5)
  } catch (error) {
    console.error("Suggestion generation failed:", error)
    throw new Error("Suggestion service unavailable")
  }
}

export async function explainCode(code: string, language: string): Promise<string> {
  const prompt = `
    Explain what this ${language} code does in simple, clear terms:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Provide:
    1. A brief overview of the code's purpose
    2. Key functionality breakdown
    3. Important patterns or techniques used
    
    Keep the explanation concise but comprehensive.
  `

  try {
    const result = await generateText({
      model: groq("llama-3.1-8b-instant"),
      prompt,
    })

    return result.text
  } catch (error) {
    console.error("Code explanation failed:", error)
    throw new Error("Code explanation service unavailable")
  }
}

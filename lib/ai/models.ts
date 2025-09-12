export interface AIModel {
  id: string
  name: string
  provider: "groq" | "openai"
  description: string
  contextLength: number
  pricing: {
    input: number // per 1M tokens
    output: number // per 1M tokens
  }
  capabilities: string[]
  speed: "fast" | "medium" | "slow"
}

export const AVAILABLE_MODELS: AIModel[] = [
  // Groq Models
  {
    id: "llama-3.3-70b-versatile",
    name: "Llama 3.3 70B",
    provider: "groq",
    description: "High-performance model for complex reasoning and code analysis",
    contextLength: 131072,
    pricing: { input: 0.59, output: 0.79 },
    capabilities: ["code-analysis", "refactoring", "bug-detection", "optimization"],
    speed: "fast",
  },
  {
    id: "llama-3.1-8b-instant",
    name: "Llama 3.1 8B",
    provider: "groq",
    description: "Fast and efficient model for quick code reviews",
    contextLength: 131072,
    pricing: { input: 0.05, output: 0.08 },
    capabilities: ["code-review", "syntax-check", "basic-refactoring"],
    speed: "fast",
  },
  {
    id: "meta-llama/llama-guard-4-12b",
    name: "Llama Guard 4 12B",
    provider: "groq",
    description: "Specialized model for code safety and security analysis",
    contextLength: 131072,
    pricing: { input: 0.2, output: 0.2 },
    capabilities: ["security-audit", "code-safety", "vulnerability-detection"],
    speed: "fast",
  },
  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    provider: "groq",
    description: "Large open-source model for comprehensive code analysis",
    contextLength: 131072,
    pricing: { input: 1.2, output: 1.2 },
    capabilities: ["advanced-analysis", "complex-refactoring", "architecture-review"],
    speed: "medium",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
    provider: "groq",
    description: "Balanced open-source model for general code tasks",
    contextLength: 131072,
    pricing: { input: 0.4, output: 0.4 },
    capabilities: ["code-analysis", "refactoring", "documentation"],
    speed: "fast",
  },
  // OpenAI Models
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    description: "Most capable model for complex code analysis and refactoring",
    contextLength: 128000,
    pricing: { input: 2.5, output: 10.0 },
    capabilities: ["advanced-analysis", "complex-refactoring", "architecture-review", "security-audit"],
    speed: "medium",
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    description: "Cost-effective model for standard code reviews",
    contextLength: 128000,
    pricing: { input: 0.15, output: 0.6 },
    capabilities: ["code-review", "refactoring", "bug-detection"],
    speed: "fast",
  },
  {
    id: "gpt-3.5-turbo",
    name: "GPT-3.5 Turbo",
    provider: "openai",
    description: "Fast and affordable for basic code analysis",
    contextLength: 16385,
    pricing: { input: 0.5, output: 1.5 },
    capabilities: ["basic-analysis", "syntax-check", "simple-refactoring"],
    speed: "fast",
  },
]

export function getModelsByProvider(provider: "groq" | "openai"): AIModel[] {
  return AVAILABLE_MODELS.filter((model) => model.provider === provider)
}

export function getModelsByCapability(capability: string): AIModel[] {
  return AVAILABLE_MODELS.filter((model) => model.capabilities.includes(capability))
}

export function getModelById(id: string): AIModel | undefined {
  return AVAILABLE_MODELS.find((model) => model.id === id)
}

export function getRecommendedModelForTask(task: string): AIModel | undefined {
  const taskKeywords = task.toLowerCase()

  // For security tasks, recommend specialized security models
  if (taskKeywords.includes("security") || taskKeywords.includes("vulnerability") || taskKeywords.includes("safety")) {
    return getModelById("meta-llama/llama-guard-4-12b") || getModelById("gpt-4o")
  }

  // For complex analysis tasks, recommend most capable models
  if (taskKeywords.includes("architecture") || taskKeywords.includes("complex")) {
    return getModelById("openai/gpt-oss-120b") || getModelById("gpt-4o") || getModelById("llama-3.3-70b-versatile")
  }

  // For speed-critical tasks, recommend fast models
  if (taskKeywords.includes("quick") || taskKeywords.includes("fast") || taskKeywords.includes("instant")) {
    return getModelById("llama-3.1-8b-instant") || getModelById("gpt-4o-mini")
  }

  // For cost-effective tasks, recommend balanced models
  if (taskKeywords.includes("review") || taskKeywords.includes("check")) {
    return getModelById("gpt-4o-mini") || getModelById("openai/gpt-oss-20b")
  }

  // Default to most capable available model
  return getModelById("gpt-4o") || getModelById("llama-3.3-70b-versatile")
}

export function getModelsByPerformance(): { fast: AIModel[]; balanced: AIModel[]; powerful: AIModel[] } {
  return {
    fast: AVAILABLE_MODELS.filter((m) => m.speed === "fast"),
    balanced: AVAILABLE_MODELS.filter((m) => m.speed === "medium"),
    powerful: AVAILABLE_MODELS.filter(
      (m) => m.capabilities.includes("advanced-analysis") || m.capabilities.includes("complex-refactoring"),
    ),
  }
}

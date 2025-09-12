"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AVAILABLE_MODELS } from "@/lib/ai/models"
import {
  GitCompare,
  Clock,
  Zap,
  Target,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Copy,
  BarChart3,
  TrendingUp,
  Users,
} from "lucide-react"

interface ModelResult {
  modelId: string
  modelName: string
  provider: string
  result: string | null
  processingTime: number
  usage?: any
  success: boolean
  error?: string
  timestamp: string
}

interface ComparisonAnalysis {
  summary: string
  strengths: Record<string, string[]>
  weaknesses: Record<string, string[]>
  accuracy: Record<string, number>
  completeness: Record<string, number>
  clarity: Record<string, number>
  recommendation: {
    bestOverall: string
    bestForSpeed: string
    bestForAccuracy: string
    reasoning: string
  }
  similarities: string[]
  differences: string[]
}

interface ComparisonResult {
  results: ModelResult[]
  comparison: ComparisonAnalysis | null
  metadata: {
    task: string
    totalProcessingTime: number
    modelsCompared: number
    successfulModels: number
    timestamp: string
  }
}

export function MultiModelComparison() {
  const [code, setCode] = useState("")
  const [task, setTask] = useState("Analyze this code for bugs and improvements")
  const [systemPrompt, setSystemPrompt] = useState("")
  const [selectedModels, setSelectedModels] = useState<string[]>(["llama-3.1-70b-versatile", "gpt-4o-mini"])
  const [isComparing, setIsComparing] = useState(false)
  const [result, setResult] = useState<ComparisonResult | null>(null)
  const [includeMetrics, setIncludeMetrics] = useState(true)

  const toggleModel = (modelId: string) => {
    setSelectedModels((prev) => (prev.includes(modelId) ? prev.filter((id) => id !== modelId) : [...prev, modelId]))
  }

  const compareModels = useCallback(async () => {
    if (!code.trim() || !task.trim() || selectedModels.length < 2) return

    setIsComparing(true)
    try {
      const response = await fetch("/api/compare-models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          task,
          models: selectedModels,
          systemPrompt: systemPrompt || undefined,
          includeMetrics,
        }),
      })

      if (!response.ok) throw new Error("Comparison failed")

      const comparisonResult = await response.json()
      setResult(comparisonResult)
    } catch (error) {
      console.error("Comparison error:", error)
    } finally {
      setIsComparing(false)
    }
  }, [code, task, selectedModels, systemPrompt, includeMetrics])

  const getProviderColor = (provider: string) => {
    return provider === "openai" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    return "text-red-400"
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="space-y-6">
      <Card className="bg-black/20 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-purple-400" />
            Multi-Model LLM Comparison
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-300 mb-2 block">Task Description</Label>
              <Input
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="Describe what you want the models to do..."
                className="bg-black/20 border-white/10 text-white"
              />
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Checkbox id="include-metrics" checked={includeMetrics} onCheckedChange={setIncludeMetrics} />
              <Label htmlFor="include-metrics" className="text-gray-300">
                Include detailed comparison analysis
              </Label>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-300 mb-2 block">System Prompt (Optional)</Label>
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Custom system prompt for all models..."
              className="bg-black/20 border-white/10 text-white"
              rows={2}
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-300 mb-3 block">
              Select Models to Compare ({selectedModels.length} selected)
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {AVAILABLE_MODELS.map((model) => (
                <div
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedModels.includes(model.id)
                      ? "bg-white/10 border-white/20"
                      : "bg-black/20 border-white/5 hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Checkbox
                      checked={selectedModels.includes(model.id)}
                      onChange={() => {}} // Handled by parent onClick
                    />
                    <Badge className={getProviderColor(model.provider)}>{model.provider.toUpperCase()}</Badge>
                  </div>
                  <div className="text-white font-medium text-sm">{model.name}</div>
                  <div className="text-gray-400 text-xs mt-1">{model.description}</div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{model.speed}</span>
                    <span>•</span>
                    <span>
                      ${model.pricing.input}/${model.pricing.output}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-300 mb-2 block">Code to Analyze</Label>
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here for multi-model comparison..."
              className="min-h-[200px] bg-black/20 border-white/10 text-white font-mono"
            />
          </div>

          <Button
            onClick={compareModels}
            disabled={!code.trim() || !task.trim() || selectedModels.length < 2 || isComparing}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
          >
            {isComparing ? (
              <>
                <GitCompare className="w-4 h-4 mr-2 animate-pulse" />
                Comparing {selectedModels.length} Models...
              </>
            ) : (
              `Compare ${selectedModels.length} Models`
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          {/* Comparison Overview */}
          <Card className="bg-black/20 border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                Comparison Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{result.metadata.modelsCompared}</div>
                  <div className="text-sm text-gray-400">Models Tested</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{result.metadata.successfulModels}</div>
                  <div className="text-sm text-gray-400">Successful</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{result.metadata.totalProcessingTime}ms</div>
                  <div className="text-sm text-gray-400">Total Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {Math.round(result.metadata.totalProcessingTime / result.metadata.modelsCompared)}ms
                  </div>
                  <div className="text-sm text-gray-400">Avg Time</div>
                </div>
              </div>

              {result.comparison && (
                <div className="p-4 bg-black/20 rounded-lg border border-white/5">
                  <h4 className="font-medium text-white mb-2">Summary</h4>
                  <p className="text-gray-300">{result.comparison.summary}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Model Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {result.results.map((modelResult, index) => (
              <Card key={modelResult.modelId} className="bg-black/20 border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className={getProviderColor(modelResult.provider)}>
                        {modelResult.provider.toUpperCase()}
                      </Badge>
                      <span>{modelResult.modelName}</span>
                      {modelResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Clock className="w-3 h-3" />
                      {modelResult.processingTime}ms
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {modelResult.success ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-400">Response</span>
                        <Button size="sm" variant="outline" onClick={() => copyToClipboard(modelResult.result!)}>
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="bg-black/40 p-3 rounded-lg max-h-64 overflow-y-auto">
                        <pre className="text-sm text-gray-300 whitespace-pre-wrap">{modelResult.result}</pre>
                      </div>

                      {result.comparison && (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400">Accuracy</span>
                            <span
                              className={`text-sm font-medium ${getScoreColor(result.comparison.accuracy[modelResult.modelId] || 0)}`}
                            >
                              {result.comparison.accuracy[modelResult.modelId] || 0}/100
                            </span>
                          </div>
                          <Progress value={result.comparison.accuracy[modelResult.modelId] || 0} className="h-1" />

                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400">Completeness</span>
                            <span
                              className={`text-sm font-medium ${getScoreColor(result.comparison.completeness[modelResult.modelId] || 0)}`}
                            >
                              {result.comparison.completeness[modelResult.modelId] || 0}/100
                            </span>
                          </div>
                          <Progress value={result.comparison.completeness[modelResult.modelId] || 0} className="h-1" />

                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400">Clarity</span>
                            <span
                              className={`text-sm font-medium ${getScoreColor(result.comparison.clarity[modelResult.modelId] || 0)}`}
                            >
                              {result.comparison.clarity[modelResult.modelId] || 0}/100
                            </span>
                          </div>
                          <Progress value={result.comparison.clarity[modelResult.modelId] || 0} className="h-1" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-red-400 text-sm">Error: {modelResult.error}</div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Detailed Analysis */}
          {result.comparison && (
            <div className="space-y-6">
              {/* Recommendations */}
              <Card className="bg-black/20 border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2 mb-2">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-medium text-gray-300">Best Overall</span>
                      </div>
                      <div className="text-white font-medium">
                        {AVAILABLE_MODELS.find((m) => m.id === result.comparison!.recommendation.bestOverall)?.name}
                      </div>
                    </div>
                    <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-medium text-gray-300">Fastest</span>
                      </div>
                      <div className="text-white font-medium">
                        {AVAILABLE_MODELS.find((m) => m.id === result.comparison!.recommendation.bestForSpeed)?.name}
                      </div>
                    </div>
                    <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4 text-green-400" />
                        <span className="text-sm font-medium text-gray-300">Most Accurate</span>
                      </div>
                      <div className="text-white font-medium">
                        {AVAILABLE_MODELS.find((m) => m.id === result.comparison!.recommendation.bestForAccuracy)?.name}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-black/20 rounded-lg border border-white/5">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Reasoning</h4>
                    <p className="text-gray-400 text-sm">{result.comparison.reasoning}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Similarities & Differences */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-black/20 border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-green-400" />
                      Similarities
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.comparison.similarities.map((similarity, index) => (
                        <li key={index} className="text-gray-300 text-sm flex items-start gap-2">
                          <CheckCircle2 className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                          {similarity}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-black/20 border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-orange-400" />
                      Key Differences
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.comparison.differences.map((difference, index) => (
                        <li key={index} className="text-gray-300 text-sm flex items-start gap-2">
                          <AlertCircle className="w-3 h-3 text-orange-400 mt-0.5 flex-shrink-0" />
                          {difference}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

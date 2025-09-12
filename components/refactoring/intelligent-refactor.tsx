"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { ModelSelector } from "@/components/model-selector"
import {
  RefreshCw,
  Code2,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Copy,
  ArrowRight,
  Zap,
  Shield,
  Eye,
} from "lucide-react"

interface RefactorChange {
  type: "modernization" | "performance" | "readability" | "structure" | "security"
  description: string
  beforeSnippet: string
  afterSnippet: string
  impact: "high" | "medium" | "low"
  reasoning: string
}

interface RefactorMetrics {
  linesReduced: number
  complexityImprovement: number
  performanceGain: number
  maintainabilityScore: number
}

interface RefactorResult {
  refactoredCode: string
  changes: RefactorChange[]
  metrics: RefactorMetrics
  recommendations: Array<{
    category: string
    suggestion: string
    priority: "high" | "medium" | "low"
  }>
  summary: string
  riskAssessment: {
    level: "low" | "medium" | "high"
    concerns: string[]
    testingRecommendations: string[]
  }
  metadata?: {
    modelUsed: string
    provider: string
    refactorType: string
    targetFramework?: string
    optimizeFor: string
    timestamp: string
  }
}

export function IntelligentRefactor() {
  const [originalCode, setOriginalCode] = useState("")
  const [selectedModel, setSelectedModel] = useState("gpt-4o")
  const [refactorType, setRefactorType] = useState("modernize")
  const [targetFramework, setTargetFramework] = useState("")
  const [preserveLogic, setPreserveLogic] = useState(true)
  const [optimizeFor, setOptimizeFor] = useState("readability")
  const [isRefactoring, setIsRefactoring] = useState(false)
  const [result, setResult] = useState<RefactorResult | null>(null)
  const [showComparison, setShowComparison] = useState(false)

  const refactorCode = useCallback(async () => {
    if (!originalCode.trim()) return

    setIsRefactoring(true)
    try {
      const response = await fetch("/api/refactor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: originalCode,
          modelId: selectedModel,
          refactorType,
          targetFramework: targetFramework || undefined,
          preserveLogic,
          optimizeFor,
        }),
      })

      if (!response.ok) throw new Error("Refactoring failed")

      const refactorResult = await response.json()
      setResult(refactorResult)
      setShowComparison(true)
    } catch (error) {
      console.error("Refactoring error:", error)
    } finally {
      setIsRefactoring(false)
    }
  }, [originalCode, selectedModel, refactorType, targetFramework, preserveLogic, optimizeFor])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case "modernization":
        return <RefreshCw className="w-4 h-4" />
      case "performance":
        return <Zap className="w-4 h-4" />
      case "readability":
        return <Eye className="w-4 h-4" />
      case "structure":
        return <Code2 className="w-4 h-4" />
      case "security":
        return <Shield className="w-4 h-4" />
      default:
        return <Code2 className="w-4 h-4" />
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "text-green-400"
      case "medium":
        return "text-yellow-400"
      case "high":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-black/20 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-400" />
            Intelligent Code Refactoring
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-300 mb-2 block">AI Model</Label>
              <ModelSelector selectedModel={selectedModel} onModelChange={setSelectedModel} capability="refactoring" />
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-300 mb-2 block">Refactor Type</Label>
              <Select value={refactorType} onValueChange={setRefactorType}>
                <SelectTrigger className="bg-black/20 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="modernize">Modernize Code</SelectItem>
                  <SelectItem value="performance">Optimize Performance</SelectItem>
                  <SelectItem value="structure">Improve Structure</SelectItem>
                  <SelectItem value="security">Enhance Security</SelectItem>
                  <SelectItem value="readability">Improve Readability</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-300 mb-2 block">Target Framework (Optional)</Label>
              <Select value={targetFramework} onValueChange={setTargetFramework}>
                <SelectTrigger className="bg-black/20 border-white/10 text-white">
                  <SelectValue placeholder="Select framework..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="React">React</SelectItem>
                  <SelectItem value="Vue">Vue.js</SelectItem>
                  <SelectItem value="Angular">Angular</SelectItem>
                  <SelectItem value="TypeScript">TypeScript</SelectItem>
                  <SelectItem value="Next.js">Next.js</SelectItem>
                  <SelectItem value="Node.js">Node.js</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-300 mb-2 block">Optimize For</Label>
              <Select value={optimizeFor} onValueChange={setOptimizeFor}>
                <SelectTrigger className="bg-black/20 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="readability">Readability</SelectItem>
                  <SelectItem value="performance">Performance</SelectItem>
                  <SelectItem value="maintainability">Maintainability</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="preserve-logic" checked={preserveLogic} onCheckedChange={setPreserveLogic} />
            <Label htmlFor="preserve-logic" className="text-gray-300">
              Preserve original logic exactly
            </Label>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-300 mb-2 block">Original Code</Label>
            <Textarea
              value={originalCode}
              onChange={(e) => setOriginalCode(e.target.value)}
              placeholder="Paste your legacy code here for intelligent refactoring..."
              className="min-h-[300px] bg-black/20 border-white/10 text-white font-mono"
            />
          </div>

          <Button
            onClick={refactorCode}
            disabled={!originalCode.trim() || isRefactoring}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {isRefactoring ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Refactoring Code...
              </>
            ) : (
              "Start Intelligent Refactoring"
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          {/* Summary & Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  Refactoring Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">{result.summary}</p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Lines Reduced:</span>
                    <span className="text-green-400 font-medium">{result.metrics.linesReduced}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Complexity Improvement:</span>
                    <span className="text-green-400 font-medium">{result.metrics.complexityImprovement}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Performance Gain:</span>
                    <span className="text-green-400 font-medium">{result.metrics.performanceGain}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Maintainability Score:</span>
                    <span className="text-green-400 font-medium">{result.metrics.maintainabilityScore}/100</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className={`w-5 h-5 ${getRiskColor(result.riskAssessment.level)}`} />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <Badge className={`${getRiskColor(result.riskAssessment.level)} bg-transparent border`}>
                    {result.riskAssessment.level.toUpperCase()} RISK
                  </Badge>
                </div>
                {result.riskAssessment.concerns.length > 0 && (
                  <div className="mb-3">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Concerns:</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      {result.riskAssessment.concerns.map((concern, index) => (
                        <li key={index}>• {concern}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-2">Testing Recommendations:</h4>
                  <ul className="text-sm text-gray-400 space-y-1">
                    {result.riskAssessment.testingRecommendations.map((rec, index) => (
                      <li key={index}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Code Comparison */}
          {showComparison && (
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-blue-400" />
                  Code Comparison
                </CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.refactoredCode)}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Refactored Code
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Original Code</h4>
                    <pre className="bg-black/40 p-4 rounded-lg text-sm text-gray-300 overflow-x-auto max-h-96 overflow-y-auto">
                      <code>{originalCode}</code>
                    </pre>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Refactored Code</h4>
                    <pre className="bg-black/40 p-4 rounded-lg text-sm text-green-300 overflow-x-auto max-h-96 overflow-y-auto">
                      <code>{result.refactoredCode}</code>
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Changes Made */}
          {result.changes.length > 0 && (
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <ArrowRight className="w-5 h-5 text-purple-400" />
                  Changes Made ({result.changes.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {result.changes.map((change, index) => (
                    <div key={index} className="p-4 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-shrink-0 mt-1">{getChangeTypeIcon(change.type)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getImpactColor(change.impact)}>{change.impact} impact</Badge>
                            <Badge variant="outline" className="text-gray-400 capitalize">
                              {change.type}
                            </Badge>
                          </div>
                          <h4 className="font-medium text-white mb-1">{change.description}</h4>
                          <p className="text-gray-400 text-sm mb-3">{change.reasoning}</p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <h5 className="text-xs font-medium text-red-300 mb-1">Before:</h5>
                              <pre className="bg-red-500/10 p-2 rounded text-xs text-red-200 overflow-x-auto">
                                <code>{change.beforeSnippet}</code>
                              </pre>
                            </div>
                            <div>
                              <h5 className="text-xs font-medium text-green-300 mb-1">After:</h5>
                              <pre className="bg-green-500/10 p-2 rounded text-xs text-green-200 overflow-x-auto">
                                <code>{change.afterSnippet}</code>
                              </pre>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Additional Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.recommendations.map((rec, index) => (
                    <div key={index} className="p-3 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="font-medium text-white">{rec.category}</h4>
                        <Badge
                          variant="outline"
                          className={
                            rec.priority === "high"
                              ? "text-red-400"
                              : rec.priority === "medium"
                                ? "text-yellow-400"
                                : "text-gray-400"
                          }
                        >
                          {rec.priority} priority
                        </Badge>
                      </div>
                      <p className="text-gray-400 text-sm">{rec.suggestion}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

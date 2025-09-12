"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { ModelSelector } from "@/components/model-selector"
import { AlertTriangle, CheckCircle, Clock, Bug, Shield, Zap, Code, TrendingUp, FileText } from "lucide-react"

interface CodeIssue {
  type: "bug" | "performance" | "security" | "style" | "maintainability"
  severity: "critical" | "high" | "medium" | "low"
  line: number
  message: string
  suggestion: string
  confidence: number
}

interface CodeMetrics {
  complexity: number
  maintainability: number
  performance: number
  security: number
  testability: number
}

interface ReviewResult {
  overallScore: number
  issues: CodeIssue[]
  metrics: CodeMetrics
  suggestions: Array<{
    category: string
    description: string
    impact: "high" | "medium" | "low"
    effort: "low" | "medium" | "high"
  }>
  summary: string
  metadata?: {
    modelUsed: string
    provider: string
    analysisType: string
    timestamp: string
  }
}

export function AutomatedReview() {
  const [code, setCode] = useState("")
  const [selectedModel, setSelectedModel] = useState("llama-3.3-70b-versatile")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<ReviewResult | null>(null)
  const [analysisType, setAnalysisType] = useState<"quick" | "comprehensive" | "security" | "debug">("comprehensive")

  const analyzeCode = useCallback(async () => {
    if (!code.trim()) return

    setIsAnalyzing(true)
    try {
      const response = await fetch("/api/code-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, modelId: selectedModel, analysisType }),
      })

      if (!response.ok) throw new Error("Analysis failed")

      const analysis = await response.json()
      setResult(analysis)
    } catch (error) {
      console.error("Analysis error:", error)
    } finally {
      setIsAnalyzing(false)
    }
  }, [code, selectedModel, analysisType])

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "bug":
        return <Bug className="w-4 h-4" />
      case "security":
        return <Shield className="w-4 h-4" />
      case "performance":
        return <Zap className="w-4 h-4" />
      case "style":
        return <Code className="w-4 h-4" />
      case "maintainability":
        return <FileText className="w-4 h-4" />
      default:
        return <AlertTriangle className="w-4 h-4" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30"
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="space-y-6">
      <Card className="bg-black/20 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            Automated Code Review
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">Select AI Model</label>
              <ModelSelector
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
                capability="code-analysis"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">Analysis Type</label>
              <div className="flex gap-2 flex-wrap">
                {(
                  [
                    { type: "quick", icon: Zap, label: "Quick" },
                    { type: "comprehensive", icon: CheckCircle, label: "Comprehensive" },
                    { type: "security", icon: Shield, label: "Security" },
                    { type: "debug", icon: Bug, label: "Debug & Test" },
                  ] as const
                ).map(({ type, icon: Icon, label }) => (
                  <Button
                    key={type}
                    variant={analysisType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAnalysisType(type)}
                    className="flex items-center gap-1"
                  >
                    <Icon className="w-3 h-3" />
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 mb-2 block">Code to Review</label>
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here for analysis..."
              className="min-h-[200px] bg-black/20 border-white/10 text-white font-mono"
            />
          </div>

          <Button
            onClick={analyzeCode}
            disabled={!code.trim() || isAnalyzing}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {isAnalyzing ? (
              <>
                <Clock className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Code...
              </>
            ) : (
              "Start Code Review"
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          {/* Overall Score */}
          <Card className="bg-black/20 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Overall Score</h3>
                <div className={`text-3xl font-bold ${getScoreColor(result.overallScore)}`}>
                  {result.overallScore}/100
                </div>
              </div>
              <Progress value={result.overallScore} className="h-2" />
              <p className="text-gray-400 mt-2">{result.summary}</p>
            </CardContent>
          </Card>

          {/* Metrics */}
          <Card className="bg-black/20 border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Code Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {Object.entries(result.metrics).map(([key, value]) => (
                  <div key={key} className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(value)}`}>{value}</div>
                    <div className="text-sm text-gray-400 capitalize">{key}</div>
                    <Progress value={value} className="h-1 mt-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Issues */}
          {result.issues.length > 0 && (
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  Issues Found ({result.issues.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.issues.map((issue, index) => (
                    <div key={index} className="p-4 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">{getIssueIcon(issue.type)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getSeverityColor(issue.severity)}>{issue.severity}</Badge>
                            <Badge variant="outline" className="text-gray-400">
                              Line {issue.line}
                            </Badge>
                            <Badge variant="outline" className="text-gray-400">
                              {issue.confidence}% confidence
                            </Badge>
                          </div>
                          <p className="text-white font-medium mb-1">{issue.message}</p>
                          <p className="text-gray-400 text-sm">{issue.suggestion}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Suggestions */}
          {result.suggestions.length > 0 && (
            <Card className="bg-black/20 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Improvement Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.suggestions.map((suggestion, index) => (
                    <div key={index} className="p-4 bg-black/20 rounded-lg border border-white/5">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-white">{suggestion.category}</h4>
                        <div className="flex gap-2">
                          <Badge
                            variant="outline"
                            className={
                              suggestion.impact === "high"
                                ? "text-green-400"
                                : suggestion.impact === "medium"
                                  ? "text-yellow-400"
                                  : "text-gray-400"
                            }
                          >
                            {suggestion.impact} impact
                          </Badge>
                          <Badge
                            variant="outline"
                            className={
                              suggestion.effort === "low"
                                ? "text-green-400"
                                : suggestion.effort === "medium"
                                  ? "text-yellow-400"
                                  : "text-red-400"
                            }
                          >
                            {suggestion.effort} effort
                          </Badge>
                        </div>
                      </div>
                      <p className="text-gray-400">{suggestion.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          {result.metadata && (
            <Card className="bg-black/20 border-white/10">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>
                    Analyzed by {result.metadata.modelUsed} ({result.metadata.provider})
                  </span>
                  <span>{new Date(result.metadata.timestamp).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

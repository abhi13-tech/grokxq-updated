"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bug, TestTube, Zap, CheckCircle, Clock } from "lucide-react"
import { ModelSelector } from "@/components/model-selector"

interface DebugResult {
  issues: Array<{
    type: string
    severity: string
    line: number
    message: string
    suggestion: string
    confidence: number
  }>
  testCases: Array<{
    name: string
    type: string
    code: string
    description: string
  }>
  fixes: Array<{
    issue: string
    solution: string
    code: string
    confidence: number
  }>
  summary: string
  metadata?: {
    modelUsed: string
    processingTime: number
  }
}

export default function DebugPage() {
  const [code, setCode] = useState("")
  const [selectedModel, setSelectedModel] = useState("llama-3.3-70b-versatile") // Updated to use supported model
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<DebugResult | null>(null)
  const [error, setError] = useState("")

  const handleDebug = async () => {
    if (!code.trim()) {
      setError("Please enter some code to debug")
      return
    }

    setIsAnalyzing(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/debug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          modelId: selectedModel,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to debug code")
      }

      const debugResult = await response.json()
      setResult(debugResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "text-red-500"
      case "high":
        return "text-orange-500"
      case "medium":
        return "text-yellow-500"
      case "low":
        return "text-blue-500"
      default:
        return "text-gray-500"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Smart Debugging Assistant</h1>
        <p className="text-muted-foreground mt-2">
          AI-powered debugging that identifies issues, suggests fixes, and generates test cases
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="h-5 w-5" />
              Code Input
            </CardTitle>
            <CardDescription>
              Paste your code below for AI-powered debugging analysis using Groq and OpenAI models
            </CardDescription>{" "}
            {/* Updated description to mention both providers */}
          </CardHeader>
          <CardContent className="space-y-4">
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              label="Debug Model"
              capability="debugging" // Added specific capability filter
            />

            <Textarea
              placeholder="Paste your code here..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />

            <Button onClick={handleDebug} disabled={isAnalyzing || !code.trim()} className="w-full">
              {isAnalyzing ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing Code...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Debug & Generate Tests
                </>
              )}
            </Button>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Debug Results
            </CardTitle>
            <CardDescription>Issues found, suggested fixes, and generated test cases</CardDescription>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="text-center py-12 text-muted-foreground">
                <Bug className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Run debugging analysis to see results</p>
              </div>
            ) : (
              <Tabs defaultValue="issues" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="issues">Issues ({result.issues.length})</TabsTrigger>
                  <TabsTrigger value="fixes">Fixes ({result.fixes.length})</TabsTrigger>
                  <TabsTrigger value="tests">Tests ({result.testCases.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="issues" className="space-y-3">
                  {result.issues.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                      <p>No issues found!</p>
                    </div>
                  ) : (
                    result.issues.map((issue, index) => (
                      <Card key={index} className="border-l-4 border-l-orange-500">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-2">
                            <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                              {issue.severity}
                            </Badge>
                            <span className="text-sm text-muted-foreground">Line {issue.line}</span>
                          </div>
                          <h4 className="font-medium mb-1">{issue.message}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{issue.suggestion}</p>
                          <div className="text-xs text-muted-foreground">Confidence: {issue.confidence}%</div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="fixes" className="space-y-3">
                  {result.fixes.map((fix, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4">
                        <h4 className="font-medium mb-2">{fix.issue}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{fix.solution}</p>
                        <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                          <code>{fix.code}</code>
                        </pre>
                        <div className="text-xs text-muted-foreground mt-2">Confidence: {fix.confidence}%</div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="tests" className="space-y-3">
                  {result.testCases.map((test, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{test.name}</h4>
                          <Badge variant="secondary">{test.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{test.description}</p>
                        <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                          <code>{test.code}</code>
                        </pre>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            )}

            {result?.metadata && (
              <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                <p>Model: {result.metadata.modelUsed}</p>
                <p>Processing time: {result.metadata.processingTime}ms</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

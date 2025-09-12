"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play, CheckCircle, Zap, Loader2, Copy, Check, Shield, Code } from "lucide-react"

export function DemoSection() {
  const [activeDemo, setActiveDemo] = useState("review")
  const [userCode, setUserCode] = useState("")
  const [language, setLanguage] = useState("javascript")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [explanation, setExplanation] = useState("")
  const [copied, setCopied] = useState(false)

  const analyzeCode = async () => {
    if (!userCode.trim()) return

    setIsAnalyzing(true)
    setAnalysis(null)
    setSuggestions([])

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: userCode,
          language,
          projectName: `Demo Analysis - ${language}`,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAnalysis(data.analysis)
      } else {
        setAnalysis(null)
        console.error("Analysis failed - please sign in to use this feature")
      }
    } catch (error) {
      console.error("Analysis failed:", error)
      setAnalysis(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getSuggestions = async () => {
    if (!userCode.trim()) return

    setIsAnalyzing(true)
    setSuggestions([])

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: userCode, language }),
      })

      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.suggestions)
      } else {
        setSuggestions([])
        console.error("Suggestions failed - please sign in to use this feature")
      }
    } catch (error) {
      console.error("Suggestions failed:", error)
      setSuggestions([])
    } finally {
      setIsAnalyzing(false)
    }
  }

  const explainCode = async () => {
    if (!userCode.trim()) return

    setIsAnalyzing(true)
    setExplanation("")

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: userCode, language }),
      })

      if (response.ok) {
        const data = await response.json()
        setExplanation(data.explanation)
      } else {
        setExplanation("")
        console.error("Explanation failed - please sign in to use this feature")
      }
    } catch (error) {
      console.error("Explanation failed:", error)
      setExplanation("")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const copyCode = async () => {
    await navigator.clipboard.writeText(userCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "text-red-400"
      case "high":
        return "text-orange-400"
      case "medium":
        return "text-yellow-400"
      case "low":
        return "text-blue-400"
      default:
        return "text-slate-400"
    }
  }

  return (
    <section id="demo" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-muted/20 to-background"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-balance mb-4">
            See <span className="gradient-text">GrokXQ</span> in Action
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Experience real-time AI-powered code analysis and improvement suggestions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Demo Controls */}
          <div className="space-y-4">
            <Button
              variant={activeDemo === "review" ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setActiveDemo("review")}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Live Code Review
            </Button>
            <Button
              variant={activeDemo === "suggestions" ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setActiveDemo("suggestions")}
            >
              <Zap className="mr-2 h-4 w-4" />
              Smart Suggestions
            </Button>
            <Button
              variant={activeDemo === "explain" ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setActiveDemo("explain")}
            >
              <Code className="mr-2 h-4 w-4" />
              Code Explanation
            </Button>
          </div>

          {/* Demo Content */}
          <div className="lg:col-span-2">
            <Card className="glassmorphism border-border/50 neon-glow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>
                    {activeDemo === "review" && "AI Code Analysis"}
                    {activeDemo === "suggestions" && "Smart Suggestions"}
                    {activeDemo === "explain" && "Code Explanation"}
                  </span>
                  <Badge variant="secondary" className="ml-auto">
                    Sign in Required
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Code Input Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Your Code:</label>
                    <div className="flex items-center space-x-2">
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="javascript">JavaScript</SelectItem>
                          <SelectItem value="typescript">TypeScript</SelectItem>
                          <SelectItem value="python">Python</SelectItem>
                          <SelectItem value="java">Java</SelectItem>
                          <SelectItem value="cpp">C++</SelectItem>
                        </SelectContent>
                      </Select>
                      {userCode && (
                        <Button variant="ghost" size="sm" onClick={copyCode} className="h-8 px-2">
                          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={userCode}
                    onChange={(e) => setUserCode(e.target.value)}
                    className="font-mono text-sm min-h-[200px] bg-muted/50"
                    placeholder="Paste your code here to see AI analysis in action..."
                  />
                </div>

                {/* Action Button */}
                <Button
                  onClick={
                    activeDemo === "review" ? analyzeCode : activeDemo === "suggestions" ? getSuggestions : explainCode
                  }
                  disabled={isAnalyzing || !userCode.trim()}
                  className="w-full"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      {activeDemo === "review" && "Analyze Code"}
                      {activeDemo === "suggestions" && "Get Suggestions"}
                      {activeDemo === "explain" && "Explain Code"}
                    </>
                  )}
                </Button>

                {activeDemo === "review" && analysis && (
                  <div className="space-y-4">
                    {/* Score Overview */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                        <Shield className="h-6 w-6 text-green-400 mx-auto mb-1" />
                        <div className="text-lg font-bold text-green-400">{analysis.security.score}%</div>
                        <div className="text-xs text-slate-400">Security</div>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <Zap className="h-6 w-6 text-blue-400 mx-auto mb-1" />
                        <div className="text-lg font-bold text-blue-400">{analysis.performance.score}%</div>
                        <div className="text-xs text-slate-400">Performance</div>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <CheckCircle className="h-6 w-6 text-purple-400 mx-auto mb-1" />
                        <div className="text-lg font-bold text-purple-400">{analysis.quality.score}%</div>
                        <div className="text-xs text-slate-400">Quality</div>
                      </div>
                    </div>

                    {/* Issues */}
                    <div className="space-y-2">
                      <h4 className="font-semibold text-foreground">Issues Found:</h4>
                      {[...analysis.security.issues, ...analysis.performance.issues, ...analysis.quality.issues].map(
                        (issue, index) => (
                          <div key={index} className="p-3 rounded-lg bg-card/50 border border-border/50">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                                    {issue.severity}
                                  </Badge>
                                  <span className="text-sm font-medium">{issue.type}</span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">{issue.description}</p>
                                <p className="text-xs text-blue-400">{issue.suggestion}</p>
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {activeDemo === "review" && !analysis && !isAnalyzing && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Please sign in to analyze your code</p>
                  </div>
                )}

                {activeDemo === "suggestions" && suggestions.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">AI Suggestions:</h4>
                    {suggestions.map((suggestion, index) => (
                      <div key={index} className="p-3 rounded-lg bg-card/50 border border-border/50">
                        <p className="text-sm text-muted-foreground">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeDemo === "suggestions" && suggestions.length === 0 && !isAnalyzing && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Please sign in to get AI suggestions</p>
                  </div>
                )}

                {activeDemo === "explain" && explanation && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">Code Explanation:</h4>
                    <div className="p-4 rounded-lg bg-card/50 border border-border/50">
                      <p className="text-sm text-muted-foreground leading-relaxed">{explanation}</p>
                    </div>
                  </div>
                )}

                {activeDemo === "explain" && !explanation && !isAnalyzing && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Please sign in to get code explanations</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}

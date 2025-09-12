"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Shield, Zap, CheckCircle, AlertTriangle, Info, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/navigation/page-header"

export default function AnalyzePage() {
  const [projectName, setProjectName] = useState("")
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("javascript")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [projectId, setProjectId] = useState<string | null>(null)
  const router = useRouter()

  const analyzeCode = async () => {
    if (!code.trim()) return

    setIsAnalyzing(true)
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          projectName: projectName || `${language} Analysis`,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAnalysis(data.analysis)
        setProjectId(data.projectId)
      } else {
        const error = await response.json()
        console.error("Analysis failed:", error)
      }
    } catch (error) {
      console.error("Analysis error:", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-400" />
      case "high":
        return <AlertTriangle className="h-4 w-4 text-orange-400" />
      case "medium":
        return <Info className="h-4 w-4 text-yellow-400" />
      case "low":
        return <Info className="h-4 w-4 text-blue-400" />
      default:
        return <Info className="h-4 w-4 text-slate-400" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "border-red-500/50 bg-red-500/10"
      case "high":
        return "border-orange-500/50 bg-orange-500/10"
      case "medium":
        return "border-yellow-500/50 bg-yellow-500/10"
      case "low":
        return "border-blue-500/50 bg-blue-500/10"
      default:
        return "border-slate-500/50 bg-slate-500/10"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="space-y-8">
        <PageHeader
          title="Code Analysis"
          description="Analyze your code with AI-powered insights"
          breadcrumbs={[{ label: "Analyze Code" }]}
          backButtonHref="/dashboard"
          actions={
            <Link href="/dashboard/projects">
              <Button variant="outline">View Projects</Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <Card className="glassmorphism border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-white">Code Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projectName" className="text-slate-200">
                    Project Name
                  </Label>
                  <Input
                    id="projectName"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="My Awesome Project"
                    className="bg-slate-800/50 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language" className="text-slate-200">
                    Language
                  </Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                      <SelectItem value="typescript">TypeScript</SelectItem>
                      <SelectItem value="python">Python</SelectItem>
                      <SelectItem value="java">Java</SelectItem>
                      <SelectItem value="cpp">C++</SelectItem>
                      <SelectItem value="go">Go</SelectItem>
                      <SelectItem value="rust">Rust</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="code" className="text-slate-200">
                  Code
                </Label>
                <Textarea
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your code here..."
                  className="font-mono text-sm min-h-[400px] bg-slate-800/50 border-slate-600 text-white"
                />
              </div>

              <Button
                onClick={analyzeCode}
                disabled={isAnalyzing || !code.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing Code...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Analyze Code
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="glassmorphism border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                Analysis Results
                {analysis && (
                  <Badge variant="outline" className="border-green-500/50 text-green-400">
                    Score: {analysis.summary.overallScore}%
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!analysis ? (
                <div className="text-center py-12">
                  <Shield className="h-16 w-16 text-slate-500 mx-auto mb-4" />
                  <p className="text-slate-400">Run an analysis to see results</p>
                </div>
              ) : (
                <Tabs defaultValue="overview" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                    <TabsTrigger value="performance">Performance</TabsTrigger>
                    <TabsTrigger value="quality">Quality</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                        <Shield className="h-8 w-8 text-green-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-green-400">{analysis.security.score}%</div>
                        <div className="text-sm text-slate-400">Security</div>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <Zap className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-blue-400">{analysis.performance.score}%</div>
                        <div className="text-sm text-slate-400">Performance</div>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <CheckCircle className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-purple-400">{analysis.quality.score}%</div>
                        <div className="text-sm text-slate-400">Quality</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="p-3 rounded-lg bg-slate-800/30">
                        <div className="text-slate-400">Lines Analyzed</div>
                        <div className="text-xl font-bold text-white">{analysis.summary.linesAnalyzed}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-800/30">
                        <div className="text-slate-400">Issues Found</div>
                        <div className="text-xl font-bold text-white">{analysis.summary.totalIssues}</div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="security" className="space-y-3">
                    {analysis.security.issues.length === 0 ? (
                      <p className="text-center text-slate-400 py-8">No security issues found!</p>
                    ) : (
                      analysis.security.issues.map((issue: any, index: number) => (
                        <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}>
                          <div className="flex items-start space-x-3">
                            {getSeverityIcon(issue.severity)}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {issue.severity}
                                </Badge>
                                <span className="text-sm font-medium text-white">{issue.type}</span>
                              </div>
                              <p className="text-sm text-slate-300 mb-2">{issue.description}</p>
                              <p className="text-xs text-blue-400">{issue.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="performance" className="space-y-3">
                    {analysis.performance.issues.length === 0 ? (
                      <p className="text-center text-slate-400 py-8">No performance issues found!</p>
                    ) : (
                      analysis.performance.issues.map((issue: any, index: number) => (
                        <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}>
                          <div className="flex items-start space-x-3">
                            {getSeverityIcon(issue.severity)}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {issue.severity}
                                </Badge>
                                <span className="text-sm font-medium text-white">{issue.type}</span>
                              </div>
                              <p className="text-sm text-slate-300 mb-2">{issue.description}</p>
                              <p className="text-xs text-blue-400">{issue.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="quality" className="space-y-3">
                    {analysis.quality.issues.length === 0 ? (
                      <p className="text-center text-slate-400 py-8">No quality issues found!</p>
                    ) : (
                      analysis.quality.issues.map((issue: any, index: number) => (
                        <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}>
                          <div className="flex items-start space-x-3">
                            {getSeverityIcon(issue.severity)}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {issue.severity}
                                </Badge>
                                <span className="text-sm font-medium text-white">{issue.type}</span>
                              </div>
                              <p className="text-sm text-slate-300 mb-2">{issue.description}</p>
                              <p className="text-xs text-blue-400">{issue.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

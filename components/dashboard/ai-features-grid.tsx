"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, RefreshCw, GitCompare, Zap, Shield, Code2, TrendingUp, ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

interface AIFeaturesStats {
  codeReview: {
    filesProcessed: number
    issuesFound: number
    totalReviews: number
  }
  refactoring: {
    filesProcessed: number
    avgPerformanceGain: number
    totalRefactorings: number
  }
  comparison: {
    totalComparisons: number
    modelsUsed: number
  }
}

export function AIFeaturesGrid() {
  const [stats, setStats] = useState<AIFeaturesStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/dashboard/ai-features")
        const data = await response.json()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch AI features stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const aiFeatures = [
    {
      id: "code-review",
      title: "Automated Code Review",
      description:
        "AI-powered analysis that catches bugs, suggests improvements, and ensures code quality standards across your entire codebase.",
      icon: CheckCircle,
      color: "text-green-400",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
      stats: {
        processed: loading
          ? "Loading..."
          : stats?.codeReview.filesProcessed
            ? `${stats.codeReview.filesProcessed} Files`
            : "0 Files",
        found: loading
          ? "Loading..."
          : stats?.codeReview.issuesFound
            ? `${stats.codeReview.issuesFound} Issues`
            : "No Issues",
        improvement: stats?.codeReview.totalReviews ? "Live Analysis" : "Ready to Start",
      },
      href: "/dashboard/code-review",
      features: ["Bug Detection", "Performance Analysis", "Security Audit", "Best Practices"],
    },
    {
      id: "refactoring",
      title: "Intelligent Refactoring",
      description:
        "Transform legacy code into modern, maintainable solutions with context-aware refactoring suggestions.",
      icon: RefreshCw,
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
      stats: {
        processed: loading
          ? "Loading..."
          : stats?.refactoring.filesProcessed
            ? `${stats.refactoring.filesProcessed} Files`
            : "0 Files",
        found: loading
          ? "Loading..."
          : stats?.refactoring.avgPerformanceGain
            ? `${stats.refactoring.avgPerformanceGain}% Performance Gain`
            : "Ready to Optimize",
        improvement: stats?.refactoring.totalRefactorings ? "Smart Transforms" : "Ready to Start",
      },
      href: "/dashboard/refactoring",
      features: ["Legacy Modernization", "Performance Optimization", "Structure Improvement", "Framework Migration"],
    },
    {
      id: "model-comparison",
      title: "Multi-Model LLM Comparison",
      description:
        "Compare outputs from multiple AI models simultaneously to get the best possible code suggestions and reviews.",
      icon: GitCompare,
      color: "text-purple-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
      stats: {
        processed: loading
          ? "Loading..."
          : stats?.comparison.totalComparisons
            ? `${stats.comparison.totalComparisons} Comparisons`
            : "Multiple Models",
        found: loading
          ? "Loading..."
          : stats?.comparison.modelsUsed
            ? `${stats.comparison.modelsUsed} Models Used`
            : "Real-time Comparison",
        improvement: stats?.comparison.totalComparisons ? "Best Results" : "Ready to Compare",
      },
      href: "/dashboard/comparison",
      features: ["Groq Models", "OpenAI Models", "Performance Metrics", "Quality Analysis"],
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            AI-Powered Code Analysis
          </h2>
          <p className="text-gray-400 mt-1">
            Advanced AI tools for code review, refactoring, and multi-model comparison
          </p>
        </div>
        <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30">
          {loading ? "Loading..." : "Real-time Processing"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {aiFeatures.map((feature) => {
          const IconComponent = feature.icon
          return (
            <Card
              key={feature.id}
              className={`bg-black/20 border-white/10 hover:bg-white/5 transition-all duration-300 group ${feature.borderColor}`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg ${feature.bgColor} ${feature.borderColor} border`}>
                    <IconComponent className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <Badge variant="outline" className="text-gray-400 border-gray-600">
                    {loading
                      ? "..."
                      : stats &&
                          ((feature.id === "code-review" && stats.codeReview.totalReviews > 0) ||
                            (feature.id === "refactoring" && stats.refactoring.totalRefactorings > 0) ||
                            (feature.id === "model-comparison" && stats.comparison.totalComparisons > 0))
                        ? "Active"
                        : "Ready"}
                  </Badge>
                </div>
                <CardTitle className="text-white text-lg group-hover:text-blue-300 transition-colors">
                  {feature.title}
                </CardTitle>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Status:</span>
                    <span className={feature.color}>{feature.stats.processed}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Results:</span>
                    <span className={feature.color}>{feature.stats.found}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Type:</span>
                    <span className={feature.color}>{feature.stats.improvement}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-300">Key Features:</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {feature.features.map((feat, index) => (
                      <div key={index} className="flex items-center gap-1 text-xs text-gray-400">
                        <div className={`w-1 h-1 rounded-full ${feature.bgColor}`} />
                        {feat}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <Link href={feature.href}>
                  <Button
                    className="w-full bg-gradient-to-r from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 text-white border-white/10 group-hover:border-white/20 transition-all"
                    variant="outline"
                  >
                    <span>Launch Tool</span>
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Stats Bar */}
      <Card className="bg-gradient-to-r from-black/40 to-black/20 border-white/10">
        <CardContent className="py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-lg font-bold text-white">Real-time</span>
              </div>
              <p className="text-xs text-gray-400">Processing Speed</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-lg font-bold text-white">Multi-Model</span>
              </div>
              <p className="text-xs text-gray-400">AI Comparison</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span className="text-lg font-bold text-white">Advanced</span>
              </div>
              <p className="text-xs text-gray-400">Code Analysis</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                <span className="text-lg font-bold text-white">Intelligent</span>
              </div>
              <p className="text-xs text-gray-400">Refactoring</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

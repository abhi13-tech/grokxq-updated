"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Code, Shield, Zap, BarChart3 } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"

interface MetricsSummary {
  totalLinesAnalyzed: number
  totalBugsFound: number
  avgSecurityScore: number
  avgPerformanceScore: number
  projectsAnalyzed: number
}

export function MetricsOverview() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch("/api/dashboard/metrics")
        const data = await response.json()
        setMetrics(data.summary)
      } catch (error) {
        console.error("Failed to fetch metrics:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()

    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchMetrics, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glassmorphism border-purple-500/20 animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-slate-700/50 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const hasData =
    metrics && (metrics.totalLinesAnalyzed > 0 || metrics.projectsAnalyzed > 0 || metrics.totalBugsFound > 0)

  if (!hasData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Analytics Overview</h2>
        </div>

        <Card className="glassmorphism border-purple-500/20">
          <CardContent className="p-8">
            <div className="text-center">
              <BarChart3 className="h-16 w-16 text-slate-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Analytics Data Yet</h3>
              <p className="text-slate-400 mb-6">Start analyzing your code to see detailed metrics and insights</p>
              <Link href="/dashboard/analyze">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600">Analyze Your First Project</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const metricCards = [
    {
      title: "Lines Analyzed",
      value: metrics?.totalLinesAnalyzed?.toLocaleString() || "0",
      icon: Code,
      color: "from-blue-500 to-cyan-500",
      badge: "Total",
    },
    {
      title: "Issues Found",
      value: metrics?.totalBugsFound?.toString() || "0",
      icon: Shield,
      color: "from-red-500 to-pink-500",
      badge: "Critical",
    },
    {
      title: "Security Score",
      value: `${Math.round(metrics?.avgSecurityScore || 0)}%`,
      icon: Shield,
      color: "from-green-500 to-emerald-500",
      badge: "Average",
    },
    {
      title: "Performance",
      value: `${Math.round(metrics?.avgPerformanceScore || 0)}%`,
      icon: Zap,
      color: "from-yellow-500 to-orange-500",
      badge: "Score",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Analytics Overview</h2>
        <Badge variant="outline" className="border-green-500/50 text-green-400">
          <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
          Live Data
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon
          return (
            <Card
              key={index}
              className="glassmorphism border-purple-500/20 hover:border-purple-400/40 transition-all duration-300"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">{metric.title}</CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-r ${metric.color} bg-opacity-20`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-white">{metric.value}</div>
                  <Badge variant="secondary" className="bg-slate-700/50 text-slate-300">
                    {metric.badge}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

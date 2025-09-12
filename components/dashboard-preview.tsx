"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Code, Users, Zap, Activity } from "lucide-react"

export function DashboardPreview() {
  const [stats, setStats] = useState({
    reviews: 0,
    refactors: 0,
    members: 0,
    quality: 0,
  })

  const [recentActivity, setRecentActivity] = useState<any[]>([])

  useEffect(() => {
    const fetchPreviewData = async () => {
      try {
        const response = await fetch("/api/dashboard/preview")
        if (response.ok) {
          const data = await response.json()
          setStats(data.stats || { reviews: 0, refactors: 0, members: 0, quality: 0 })
          setRecentActivity(data.activities || [])
        }
      } catch (error) {
        console.error("Failed to fetch preview data:", error)
      }
    }

    fetchPreviewData()
    const interval = setInterval(fetchPreviewData, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background to-muted/20"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-balance mb-4">
            Your AI-Powered <span className="gradient-text">Dashboard</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Get real-time insights into your code quality, team performance, and AI assistance metrics.
          </p>
        </div>

        <div className="glassmorphism rounded-2xl p-8 neon-glow">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Real Stats Cards */}
            <Card className="glassmorphism border-border/50 relative overflow-hidden">
              {stats.reviews > 0 && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full animate-pulse m-2"></div>
              )}
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Code Reviews</CardTitle>
                <Code className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold transition-all duration-500">{stats.reviews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Total completed</p>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-border/50 relative overflow-hidden">
              {stats.refactors > 0 && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full animate-pulse m-2"></div>
              )}
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Refactors</CardTitle>
                <Zap className="h-4 w-4 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold transition-all duration-500">{stats.refactors.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Total completed</p>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-border/50 relative overflow-hidden">
              {stats.members > 0 && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-purple-500 rounded-full animate-pulse m-2"></div>
              )}
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                <Users className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold transition-all duration-500">{stats.members}</div>
                <p className="text-xs text-muted-foreground">Active users</p>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-border/50 relative overflow-hidden">
              {stats.quality > 0 && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full animate-pulse m-2"></div>
              )}
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold transition-all duration-500">{stats.quality}%</div>
                <p className="text-xs text-muted-foreground">Average score</p>
              </CardContent>
            </Card>
          </div>

          {/* Real Activity Feed */}
          <Card className="glassmorphism border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-4 w-4" />
                <span>Recent Activity</span>
                {recentActivity.length > 0 && (
                  <Badge variant="secondary" className="animate-pulse">
                    Live
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No recent activity</p>
                  <p className="text-sm text-muted-foreground/70">Start analyzing code to see activity here</p>
                </div>
              ) : (
                recentActivity.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between animate-in slide-in-from-right duration-500"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                      <span className="text-sm">{activity.text}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary">{activity.type}</Badge>
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

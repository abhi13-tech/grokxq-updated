"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Code, Shield, Zap, Clock, Activity } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"

interface ActivityItem {
  id: string
  type: "analysis" | "security" | "performance" | "suggestion"
  message: string
  timestamp: string
  severity?: "low" | "medium" | "high" | "critical"
  project_name?: string
}

export function ActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch("/api/dashboard/activities")
        if (response.ok) {
          const data = await response.json()
          setActivities(data.activities || [])
        }
      } catch (error) {
        console.error("Failed to fetch activities:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()

    const interval = setInterval(fetchActivities, 30000)
    return () => clearInterval(interval)
  }, [])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "analysis":
        return Code
      case "security":
        return Shield
      case "performance":
        return Zap
      default:
        return Code
    }
  }

  const getSeverityColor = (severity?: string) => {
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
        return "bg-slate-500/20 text-slate-400 border-slate-500/30"
    }
  }

  if (loading) {
    return (
      <Card className="glassmorphism border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-white">Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start space-x-3 animate-pulse">
                <div className="w-8 h-8 bg-slate-700/50 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-700/50 rounded w-3/4"></div>
                  <div className="h-2 bg-slate-700/50 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glassmorphism border-purple-500/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">Live Activity</CardTitle>
        {activities.length > 0 && (
          <Badge variant="outline" className="border-green-500/50 text-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
            Real-time
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="h-12 w-12 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400 mb-2">No activity yet</p>
            <p className="text-sm text-slate-500 mb-4">Start analyzing code to see your activity feed</p>
            <Link href="/dashboard/analyze">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600">Analyze Code</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.type)
              return (
                <div
                  key={activity.id}
                  className="flex items-start space-x-3 p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="p-1.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600">
                    <Icon className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 leading-relaxed">{activity.message}</p>
                    {activity.project_name && (
                      <p className="text-xs text-slate-500 mt-1">Project: {activity.project_name}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center text-xs text-slate-500">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(activity.timestamp).toLocaleTimeString()}
                      </div>
                      {activity.severity && (
                        <Badge variant="outline" className={getSeverityColor(activity.severity)} size="sm">
                          {activity.severity}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

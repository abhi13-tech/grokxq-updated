"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Code, Calendar, MoreHorizontal } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"

interface Project {
  id: string
  name: string
  language: string
  created_at: string
  analysis_result?: any
}

export function RecentProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch("/api/projects")
        const data = await response.json()
        setProjects(data.projects?.slice(0, 5) || [])
      } catch (error) {
        console.error("Failed to fetch projects:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      javascript: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      typescript: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      python: "bg-green-500/20 text-green-400 border-green-500/30",
      java: "bg-red-500/20 text-red-400 border-red-500/30",
      cpp: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      default: "bg-slate-500/20 text-slate-400 border-slate-500/30",
    }
    return colors[language.toLowerCase()] || colors.default
  }

  if (loading) {
    return (
      <Card className="glassmorphism border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-white">Recent Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="w-10 h-10 bg-slate-700/50 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-700/50 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-700/50 rounded w-1/2"></div>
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
        <CardTitle className="text-white">Recent Projects</CardTitle>
        <Link href="/dashboard/projects">
          <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <div className="text-center py-8">
            <Code className="h-12 w-12 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400">No projects yet. Start by analyzing some code!</p>
            <Link href="/dashboard/analyze">
              <Button className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600">Analyze Code</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                    <Code className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">{project.name}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className={getLanguageColor(project.language)}>
                        {project.language}
                      </Badge>
                      <div className="flex items-center text-xs text-slate-400">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(project.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {project.analysis_result && (
                    <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                      {Math.round(project.analysis_result.summary?.overallScore || 0)}% Score
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

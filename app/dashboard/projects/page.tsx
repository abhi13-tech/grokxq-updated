"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Code, Calendar, Search, Trash2, Eye, MoreHorizontal } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/navigation/page-header"

interface Project {
  id: string
  name: string
  language: string
  created_at: string
  analysis_result?: any
  code: string
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects")
      const data = await response.json()
      setProjects(data.projects || [])
    } catch (error) {
      console.error("Failed to fetch projects:", error)
    } finally {
      setLoading(false)
    }
  }

  const deleteProject = async (projectId: string) => {
    try {
      const response = await fetch("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      })

      if (response.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId))
      }
    } catch (error) {
      console.error("Failed to delete project:", error)
    }
  }

  const filteredProjects = projects.filter((project) => project.name.toLowerCase().includes(searchTerm.toLowerCase()))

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 space-y-8">
      <PageHeader
        title="My Projects"
        description="Manage your analyzed code projects"
        breadcrumbs={[{ label: "Projects" }]}
        backButtonHref="/dashboard"
        actions={
          <Link href="/dashboard/analyze">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600">Analyze New Code</Button>
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Search */}
        <Card className="glassmorphism border-purple-500/20">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-600 text-white"
              />
            </div>
          </CardContent>
        </Card>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="glassmorphism border-purple-500/20 animate-pulse">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="h-6 bg-slate-700/50 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-700/50 rounded w-1/2"></div>
                    <div className="h-20 bg-slate-700/50 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <Card className="glassmorphism border-purple-500/20">
            <CardContent className="text-center py-12">
              <Code className="h-16 w-16 text-slate-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No projects found</h3>
              <p className="text-slate-400 mb-6">
                {searchTerm ? "No projects match your search." : "Start by analyzing some code!"}
              </p>
              <Link href="/dashboard/analyze">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600">Analyze Your First Project</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                className="glassmorphism border-purple-500/20 hover:border-purple-400/40 transition-all duration-300 group"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white text-lg mb-2">{project.name}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={getLanguageColor(project.language)}>
                          {project.language}
                        </Badge>
                        <div className="flex items-center text-xs text-slate-400">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteProject(project.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {/* Code Preview */}
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <pre className="text-xs text-slate-300 overflow-hidden">
                        {project.code.slice(0, 120)}
                        {project.code.length > 120 && "..."}
                      </pre>
                    </div>

                    {/* Analysis Results */}
                    {project.analysis_result && (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded bg-green-500/10 border border-green-500/20">
                          <div className="text-sm font-bold text-green-400">
                            {project.analysis_result.security?.score || 0}%
                          </div>
                          <div className="text-xs text-slate-400">Security</div>
                        </div>
                        <div className="p-2 rounded bg-blue-500/10 border border-blue-500/20">
                          <div className="text-sm font-bold text-blue-400">
                            {project.analysis_result.performance?.score || 0}%
                          </div>
                          <div className="text-xs text-slate-400">Performance</div>
                        </div>
                        <div className="p-2 rounded bg-purple-500/10 border border-purple-500/20">
                          <div className="text-sm font-bold text-purple-400">
                            {project.analysis_result.quality?.score || 0}%
                          </div>
                          <div className="text-xs text-slate-400">Quality</div>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="flex-1 text-xs bg-transparent">
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" variant="ghost" className="px-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

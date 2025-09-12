"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Rocket, RotateCcw, Users, Bug, Activity } from "lucide-react"

const features = [
  {
    icon: Rocket,
    title: "Automated Code Review",
    description:
      "AI-powered analysis that catches bugs, suggests improvements, and ensures code quality standards across your entire codebase.",
    color: "text-blue-500",
  },
  {
    icon: RotateCcw,
    title: "Intelligent Refactoring",
    description:
      "Transform legacy code into modern, maintainable solutions with context-aware refactoring suggestions.",
    color: "text-green-500",
  },
  {
    icon: Users,
    title: "Multi-Model LLM Comparison",
    description:
      "Compare outputs from multiple AI models simultaneously to get the best possible code suggestions and reviews.",
    color: "text-purple-500",
  },
  {
    icon: Bug,
    title: "Smart Debugging Assistant",
    description:
      "AI-powered debugging that identifies root causes, suggests fixes, and generates comprehensive test cases for your code.",
    color: "text-orange-500",
  },
]

export function FeaturesSection() {
  const [featureStats, setFeatureStats] = useState<any[]>([])
  const [activeFeature, setActiveFeature] = useState(0)

  useEffect(() => {
    const fetchFeatureStats = async () => {
      try {
        const response = await fetch("/api/features/stats")
        if (response.ok) {
          const data = await response.json()
          setFeatureStats(data.stats || [])
        }
      } catch (error) {
        console.error("Failed to fetch feature stats:", error)
      }
    }

    fetchFeatureStats()
    const interval = setInterval(fetchFeatureStats, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background to-muted/20"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-balance mb-4">
            Supercharge Your <span className="gradient-text">Development</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Experience the future of code development with AI-powered tools designed for modern developers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className={`glassmorphism border-border/50 hover:border-primary/50 transition-all duration-300 group hover:neon-glow ${
                activeFeature === index ? "ring-2 ring-primary/50 neon-glow" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div
                      className={`p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors ${
                        activeFeature === index ? "animate-pulse" : ""
                      }`}
                    >
                      <feature.icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                  </div>
                  {activeFeature === index && (
                    <Badge variant="secondary" className="animate-pulse">
                      <Activity className="h-3 w-3 mr-1" />
                      Live
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-muted-foreground text-base leading-relaxed">
                  {feature.description}
                </CardDescription>

                {featureStats[index] && (
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                    {Object.entries(featureStats[index]).map(([key, value]) => (
                      <div key={key} className="text-center">
                        <div className="text-lg font-bold text-primary">
                          {typeof value === "number" ? value.toLocaleString() : value}
                        </div>
                        <div className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, " $1")}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

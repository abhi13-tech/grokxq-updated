"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AnimatedCounter } from "@/components/ui/animated-counter"
import { useIntersectionObserver } from "@/hooks/use-intersection-observer"
import { useRealTimeStats } from "@/hooks/use-real-time-stats"
import { createClient } from "@/lib/supabase/client"
import { ArrowRight, Code, Zap, Brain, Users, Activity, Play, Sparkles } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  const { stats, isLoading } = useRealTimeStats()
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0.1 })

  const [typedText, setTypedText] = useState("")
  const [currentPhrase, setCurrentPhrase] = useState(0)
  const [user, setUser] = useState<any>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const supabase = createClient()

  const phrases = [
    "Automate code reviews with AI precision",
    "Refactor instantly with smart suggestions",
    "Compare multiple LLMs for best results",
    "Ship faster, higher-quality code",
  ]

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  useEffect(() => {
    const phrase = phrases[currentPhrase]
    let index = 0
    let isDeleting = false

    const typeInterval = setInterval(
      () => {
        if (!isDeleting && index <= phrase.length) {
          setTypedText(phrase.slice(0, index))
          index++
        } else if (!isDeleting && index > phrase.length) {
          setTimeout(() => {
            isDeleting = true
          }, 2000)
        } else if (isDeleting && index > 0) {
          setTypedText(phrase.slice(0, index))
          index--
        } else if (isDeleting && index === 0) {
          setCurrentPhrase((prev) => (prev + 1) % phrases.length)
          isDeleting = false
        }
      },
      isDeleting ? 50 : 80,
    )

    return () => clearInterval(typeInterval)
  }, [currentPhrase])

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted">
        <div
          className="absolute w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float transition-all duration-1000"
          style={{
            top: `${20 + mousePosition.y * 0.01}%`,
            left: `${10 + mousePosition.x * 0.01}%`,
          }}
        />
        <div
          className="absolute w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float transition-all duration-1000"
          style={{
            animationDelay: "1s",
            bottom: `${20 + mousePosition.y * 0.005}%`,
            right: `${10 + mousePosition.x * 0.005}%`,
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl transition-all duration-500"
          style={{
            transform: `translate(-50%, -50%) scale(${1 + mousePosition.x * 0.0001})`,
          }}
        />
      </div>

      {stats.activeUsers > 0 && (
        <div className="absolute top-4 right-4 md:top-8 md:right-8 z-20">
          <Badge
            variant="secondary"
            className="animate-pulse bg-black/40 text-white border-white/20 hover:scale-105 transition-transform cursor-pointer backdrop-blur-md"
          >
            <Activity className="h-3 w-3 mr-1 animate-pulse" />
            <AnimatedCounter value={stats.activeUsers} className="font-mono" /> developers online
          </Badge>
        </div>
      )}

      <div
        className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center transition-all duration-1000 ${
          isIntersecting ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-balance leading-tight">
                <span className="gradient-text inline-block animate-float">
                  <Sparkles className="inline h-8 w-8 md:h-12 md:w-12 mr-2 animate-spin" />
                  GrokXQ
                </span>
                <br />
                <span className="text-foreground inline-block" style={{ animationDelay: "0.2s" }}>
                  AI-Powered
                </span>
                <br />
                <span className="text-foreground inline-block" style={{ animationDelay: "0.4s" }}>
                  Developer Toolkit
                </span>
              </h1>
            </div>

            <div className="h-20 md:h-16 flex items-center justify-center">
              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto">
                <span className="gradient-text font-semibold block md:inline">{typedText}</span>
                <span className="animate-pulse text-primary">|</span>
                <br className="md:hidden" />
                <span className="text-sm md:text-base mt-2 md:mt-0 block md:inline">
                  {" "}
                  for faster, higher-quality feedback.
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {user ? (
              <>
                <Link href="/dashboard" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto text-lg px-8 py-4 animate-pulse-glow group hover:scale-105 transition-all duration-300"
                  >
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/dashboard/analyze" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto text-lg px-8 py-4 bg-transparent hover:bg-white/10 transition-all duration-300"
                  >
                    <Code className="mr-2 h-5 w-5" />
                    Analyze Code
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/signup" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto text-lg px-8 py-4 animate-pulse-glow group hover:scale-105 transition-all duration-300"
                  >
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <a href="#demo" className="w-full sm:w-auto">
                  
                </a>
              </>
            )}
          </div>

          {(stats.codeReviews > 0 || stats.refactorsToday > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8 mt-16 max-w-4xl mx-auto">
              <div className="flex flex-col items-center space-y-3 card-glassmorphism p-6 rounded-xl neon-glow group hover:scale-105 hover:bg-white/5 transition-all duration-300 cursor-pointer">
                <Code className="h-10 w-10 text-primary group-hover:animate-pulse" />
                <span className="text-base font-semibold text-white">Code Reviews</span>
                <Badge variant="outline" className="text-sm bg-black/20 text-white border-white/20 px-3 py-1">
                  <AnimatedCounter value={stats.codeReviews} /> today
                </Badge>
              </div>

              <div className="flex flex-col items-center space-y-3 card-glassmorphism p-6 rounded-xl neon-glow group hover:scale-105 hover:bg-white/5 transition-all duration-300 cursor-pointer">
                <Zap className="h-10 w-10 text-secondary group-hover:animate-pulse" />
                <span className="text-base font-semibold text-white">Instant Refactors</span>
                <Badge variant="outline" className="text-sm bg-black/20 text-white border-white/20 px-3 py-1">
                  <AnimatedCounter value={stats.refactorsToday} /> completed
                </Badge>
              </div>

              <div className="flex flex-col items-center space-y-3 card-glassmorphism p-6 rounded-xl neon-glow group hover:scale-105 hover:bg-white/5 transition-all duration-300 cursor-pointer">
                <Brain className="h-10 w-10 text-accent group-hover:animate-pulse" />
                <span className="text-base font-semibold text-white">Multi-LLM Analysis</span>
                <Badge variant="outline" className="text-sm bg-black/20 text-white border-white/20 px-3 py-1">
                  <AnimatedCounter value={stats.analysesCompleted} /> analyses
                </Badge>
              </div>
            </div>
          )}

          {stats.activeUsers > 0 && (
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground max-w-2xl mx-auto">
              <div className="flex items-center justify-center space-x-2 hover:text-white transition-colors">
                <Users className="h-4 w-4" />
                <span>
                  <AnimatedCounter value={stats.activeUsers} />+ developers
                </span>
              </div>
              <div className="flex items-center justify-center space-x-2 hover:text-white transition-colors">
                <Code className="h-4 w-4" />
                <span>
                  <AnimatedCounter value={stats.codeReviews} />+ reviews
                </span>
              </div>
              <div className="flex items-center justify-center space-x-2 hover:text-white transition-colors">
                <Zap className="h-4 w-4" />
                <span>99.9% uptime</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

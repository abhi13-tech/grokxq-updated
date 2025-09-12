"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface LiveStats {
  activeUsers: number
  codeReviews: number
  refactorsToday: number
  analysesCompleted: number
}

export function useRealTimeStats() {
  const [stats, setStats] = useState<LiveStats>({
    activeUsers: 0,
    codeReviews: 0,
    refactorsToday: 0,
    analysesCompleted: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/dashboard/live-stats")
        if (response.ok) {
          const data = await response.json()
          setStats(data.stats)
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()

    // Real-time updates every 10 seconds
    const interval = setInterval(fetchStats, 10000)

    // Subscribe to real-time changes
    const channel = supabase
      .channel("live-stats")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchStats()
      })
      .subscribe()

    return () => {
      clearInterval(interval)
      supabase.removeChannel(channel)
    }
  }, [supabase])

  return { stats, isLoading }
}

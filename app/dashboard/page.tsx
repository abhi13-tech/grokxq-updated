"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { MetricsOverview } from "@/components/dashboard/metrics-overview"
import { RecentProjects } from "@/components/dashboard/recent-projects"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { CodeAnalysisChart } from "@/components/dashboard/code-analysis-chart"
import { AIFeaturesGrid } from "@/components/dashboard/ai-features-grid"
import { PageHeader } from "@/components/navigation/page-header"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get user profile
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

      setProfile(profile)
      setLoading(false)
    }

    getUser()
  }, [supabase.auth, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${profile?.full_name || user.email?.split("@")[0] || "Developer"}!`}
        showBackButton={false}
      />

      <div className="space-y-8">
        <AIFeaturesGrid />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <MetricsOverview />
            <CodeAnalysisChart />
            <RecentProjects />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  )
}

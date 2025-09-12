import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get aggregated metrics for the user
    const { data: metrics, error } = await supabase
      .from("dashboard_metrics")
      .select("*")
      .eq("user_id", user.id)
      .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Last 30 days

    if (error) {
      return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 })
    }

    // Aggregate metrics by type
    const aggregated = metrics.reduce(
      (acc, metric) => {
        if (!acc[metric.metric_type]) {
          acc[metric.metric_type] = []
        }
        acc[metric.metric_type].push(metric)
        return acc
      },
      {} as Record<string, any[]>,
    )

    // Calculate totals and averages
    const summary = {
      totalLinesAnalyzed: aggregated.lines_analyzed?.reduce((sum, m) => sum + Number(m.value), 0) || 0,
      totalBugsFound: aggregated.bugs_found?.reduce((sum, m) => sum + Number(m.value), 0) || 0,
      avgSecurityScore:
        aggregated.security_score?.reduce((sum, m) => sum + Number(m.value), 0) /
          (aggregated.security_score?.length || 1) || 0,
      avgPerformanceScore:
        aggregated.performance_score?.reduce((sum, m) => sum + Number(m.value), 0) /
          (aggregated.performance_score?.length || 1) || 0,
      projectsAnalyzed: new Set(metrics.map((m) => m.date)).size,
    }

    return NextResponse.json({
      summary,
      metrics: aggregated,
    })
  } catch (error) {
    console.error("Dashboard metrics API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

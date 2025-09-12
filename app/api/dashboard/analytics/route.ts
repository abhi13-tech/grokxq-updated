import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch real analysis data from the last 7 days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const { data: analyses, error } = await supabase
      .from("code_analyses")
      .select("*")
      .eq("user_id", user.id)
      .gte("created_at", sevenDaysAgo.toISOString())
      .order("created_at", { ascending: true })

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ chartData: [] })
    }

    // Group analyses by date and calculate averages
    const chartData = []
    const dateMap = new Map()

    analyses?.forEach((analysis) => {
      const date = new Date(analysis.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })

      if (!dateMap.has(date)) {
        dateMap.set(date, {
          date,
          security: [],
          performance: [],
          quality: [],
          linesAnalyzed: [],
        })
      }

      const dayData = dateMap.get(date)
      dayData.security.push(analysis.security_score || 0)
      dayData.performance.push(analysis.performance_score || 0)
      dayData.quality.push(analysis.quality_score || 0)
      dayData.linesAnalyzed.push(analysis.lines_analyzed || 0)
    })

    // Calculate averages for each day
    dateMap.forEach((dayData, date) => {
      chartData.push({
        date,
        security: Math.round(dayData.security.reduce((a, b) => a + b, 0) / dayData.security.length),
        performance: Math.round(dayData.performance.reduce((a, b) => a + b, 0) / dayData.performance.length),
        quality: Math.round(dayData.quality.reduce((a, b) => a + b, 0) / dayData.quality.length),
        linesAnalyzed: dayData.linesAnalyzed.reduce((a, b) => a + b, 0),
      })
    })

    return NextResponse.json({ chartData })
  } catch (error) {
    console.error("Analytics API error:", error)
    return NextResponse.json({ chartData: [] })
  }
}

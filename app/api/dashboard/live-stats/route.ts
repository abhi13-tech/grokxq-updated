import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Get real stats from database
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ stats: { activeUsers: 0, codeReviews: 0, refactorsToday: 0 } })
    }

    // Fetch real statistics from database
    const [reviewsResult, refactorsResult, usersResult] = await Promise.all([
      supabase.from("code_analyses").select("id", { count: "exact" }),
      supabase
        .from("code_analyses")
        .select("id", { count: "exact" })
        .gte("created_at", new Date().toISOString().split("T")[0]),
      supabase.from("profiles").select("id", { count: "exact" }),
    ])

    const stats = {
      activeUsers: usersResult.count || 0,
      codeReviews: reviewsResult.count || 0,
      refactorsToday: refactorsResult.count || 0,
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error("Failed to fetch live stats:", error)
    return NextResponse.json({ stats: { activeUsers: 0, codeReviews: 0, refactorsToday: 0 } })
  }
}

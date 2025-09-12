import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Get real preview data from database
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({
        stats: { reviews: 0, refactors: 0, members: 0, quality: 0 },
        activities: [],
      })
    }

    // Fetch real statistics
    const { data: analyses } = await supabase
      .from("code_analyses")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10)

    const stats = {
      reviews: analyses?.length || 0,
      refactors: analyses?.filter((a) => a.analysis_result?.refactoring)?.length || 0,
      members: 1, // Current user
      quality:
        analyses?.length > 0
          ? Math.round(
              analyses.reduce((acc, a) => acc + (a.analysis_result?.summary?.overallScore || 0), 0) / analyses.length,
            )
          : 0,
    }

    const activities =
      analyses?.slice(0, 5).map((analysis) => ({
        id: analysis.id,
        text: `Analyzed ${analysis.project_name}`,
        type: "Analysis",
        time: new Date(analysis.created_at).toLocaleTimeString(),
      })) || []

    return NextResponse.json({ stats, activities })
  } catch (error) {
    console.error("Failed to fetch preview data:", error)
    return NextResponse.json({
      stats: { reviews: 0, refactors: 0, members: 0, quality: 0 },
      activities: [],
    })
  }
}

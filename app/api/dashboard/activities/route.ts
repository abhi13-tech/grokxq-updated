import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch real activities from code_analyses table
    const { data: analyses, error } = await supabase
      .from("code_analyses")
      .select(`
        id,
        created_at,
        result,
        projects (
          name,
          language
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch activities" }, { status: 500 })
    }

    // Transform analyses into activity items
    const activities =
      analyses?.map((analysis) => {
        const result = analysis.result
        const projectName = analysis.projects?.name || "Unknown Project"

        // Create activity based on analysis results
        let message = `Code analysis completed for ${projectName}`
        let type = "analysis"
        let severity = undefined

        // Add specific activities based on findings
        if (result?.security?.issues?.length > 0) {
          const criticalIssues = result.security.issues.filter((issue: any) => issue.severity === "critical")
          if (criticalIssues.length > 0) {
            message = `${criticalIssues.length} critical security issue(s) found in ${projectName}`
            type = "security"
            severity = "critical"
          }
        } else if (result?.performance?.score < 60) {
          message = `Performance issues detected in ${projectName}`
          type = "performance"
          severity = "medium"
        }

        return {
          id: analysis.id,
          type,
          message,
          timestamp: analysis.created_at,
          severity,
          project_name: projectName,
        }
      }) || []

    return NextResponse.json({ activities })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

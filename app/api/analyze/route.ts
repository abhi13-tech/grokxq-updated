import { createClient } from "@/lib/supabase/server"
import { analyzeCode } from "@/lib/ai/code-analyzer"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { code, language, projectName } = await request.json()

    if (!code || !language) {
      return NextResponse.json({ error: "Code and language are required" }, { status: 400 })
    }

    // Get authenticated user
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Analyze the code using AI
    const analysis = await analyzeCode(code, language)

    // Save project to database
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: projectName || `${language} Analysis`,
        description: `Code analysis for ${language} project`,
        code,
        language,
        result: analysis,
      })
      .select()
      .single()

    if (projectError) {
      console.error("Failed to save project:", projectError)
      return NextResponse.json({ error: "Failed to save analysis" }, { status: 500 })
    }

    // Save detailed analysis results
    const analysisPromises = [
      supabase.from("code_analyses").insert({
        project_id: project.id,
        user_id: user.id,
        analysis_type: "security",
        result: analysis.security,
        confidence_score: analysis.security.score / 100,
      }),
      supabase.from("code_analyses").insert({
        project_id: project.id,
        user_id: user.id,
        analysis_type: "performance",
        result: analysis.performance,
        confidence_score: analysis.performance.score / 100,
      }),
      supabase.from("code_analyses").insert({
        project_id: project.id,
        user_id: user.id,
        analysis_type: "quality",
        result: analysis.quality,
        confidence_score: analysis.quality.score / 100,
      }),
    ]

    await Promise.all(analysisPromises)

    // Update user metrics
    await supabase.from("dashboard_metrics").insert([
      {
        user_id: user.id,
        metric_type: "lines_analyzed",
        value: analysis.summary.linesAnalyzed,
      },
      {
        user_id: user.id,
        metric_type: "bugs_found",
        value: analysis.summary.totalIssues,
      },
      {
        user_id: user.id,
        metric_type: "security_score",
        value: analysis.security.score,
      },
      {
        user_id: user.id,
        metric_type: "performance_score",
        value: analysis.performance.score,
      },
    ])

    return NextResponse.json({
      success: true,
      projectId: project.id,
      analysis,
    })
  } catch (error) {
    console.error("Analysis API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

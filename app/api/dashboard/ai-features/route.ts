import { createServerClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get code review stats from code_analyses where analysis_type = 'review'
    const { data: codeReviews, error: reviewError } = await supabase
      .from("code_analyses")
      .select("id, result, confidence_score")
      .eq("user_id", user.id)
      .eq("analysis_type", "review")

    // Get refactoring stats from code_analyses where analysis_type = 'refactor'
    const { data: refactorings, error: refactorError } = await supabase
      .from("code_analyses")
      .select("id, result, confidence_score")
      .eq("user_id", user.id)
      .eq("analysis_type", "refactor")

    // Get model comparison stats from code_analyses where analysis_type = 'comparison'
    const { data: comparisons, error: comparisonError } = await supabase
      .from("code_analyses")
      .select("id, result, confidence_score")
      .eq("user_id", user.id)
      .eq("analysis_type", "comparison")

    if (reviewError || refactorError || comparisonError) {
      console.error("Database errors:", { reviewError, refactorError, comparisonError })
    }

    // Calculate aggregated stats from the result JSONB data
    const codeReviewStats = {
      filesProcessed:
        codeReviews?.reduce((sum, review) => {
          const result = review.result as any
          return sum + (result?.files_analyzed || 0)
        }, 0) || 0,
      issuesFound:
        codeReviews?.reduce((sum, review) => {
          const result = review.result as any
          return sum + (result?.issues_found || 0)
        }, 0) || 0,
      totalReviews: codeReviews?.length || 0,
    }

    const refactoringStats = {
      filesProcessed:
        refactorings?.reduce((sum, refactor) => {
          const result = refactor.result as any
          return sum + (result?.files_processed || 0)
        }, 0) || 0,
      avgPerformanceGain:
        refactorings?.length > 0
          ? Math.round(
              refactorings.reduce((sum, refactor) => {
                const result = refactor.result as any
                return sum + (result?.performance_improvement || 0)
              }, 0) / refactorings.length,
            )
          : 0,
      totalRefactorings: refactorings?.length || 0,
    }

    const comparisonStats = {
      totalComparisons: comparisons?.length || 0,
      modelsUsed:
        comparisons?.reduce((sum, comp) => {
          const result = comp.result as any
          return sum + (result?.models_compared || 0)
        }, 0) || 0,
    }

    return NextResponse.json({
      codeReview: codeReviewStats,
      refactoring: refactoringStats,
      comparison: comparisonStats,
    })
  } catch (error) {
    console.error("AI features API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

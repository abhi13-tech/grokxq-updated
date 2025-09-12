import { createClient } from "@/lib/supabase/server"
import { explainCode } from "@/lib/ai/code-analyzer"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { code, language } = await request.json()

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

    // Generate explanation using AI
    const explanation = await explainCode(code, language)

    return NextResponse.json({
      success: true,
      explanation,
    })
  } catch (error) {
    console.error("Explanation API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

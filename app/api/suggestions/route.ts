import { createClient } from "@/lib/supabase/server"
import { generateCodeSuggestions } from "@/lib/ai/code-analyzer"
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

    // Generate suggestions using AI
    const suggestions = await generateCodeSuggestions(code, language)

    return NextResponse.json({
      success: true,
      suggestions,
    })
  } catch (error) {
    console.error("Suggestions API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

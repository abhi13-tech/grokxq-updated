"use client"

import { MultiModelComparison } from "@/components/comparison/multi-model-comparison"
import { PageHeader } from "@/components/navigation/page-header"

export default function ComparisonPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Multi-Model LLM Comparison"
        description="Compare outputs from multiple AI models simultaneously to get the best results for your tasks"
        breadcrumbs={[{ label: "AI Features", href: "/dashboard" }, { label: "Model Comparison" }]}
        backButtonHref="/dashboard"
      />

      <MultiModelComparison />
    </div>
  )
}

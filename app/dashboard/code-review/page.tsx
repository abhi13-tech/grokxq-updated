"use client"

import { AutomatedReview } from "@/components/code-review/automated-review"
import { PageHeader } from "@/components/navigation/page-header"

export default function CodeReviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Automated Code Review"
        description="AI-powered code analysis that catches bugs, suggests improvements, and ensures quality standards"
        breadcrumbs={[{ label: "AI Features", href: "/dashboard" }, { label: "Code Review" }]}
        backButtonHref="/dashboard"
      />

      <AutomatedReview />
    </div>
  )
}

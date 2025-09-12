"use client"

import { IntelligentRefactor } from "@/components/refactoring/intelligent-refactor"
import { PageHeader } from "@/components/navigation/page-header"

export default function RefactoringPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Intelligent Refactoring"
        description="Transform legacy code with context-aware refactoring suggestions and automated improvements"
        breadcrumbs={[{ label: "AI Features", href: "/dashboard" }, { label: "Refactoring" }]}
        backButtonHref="/dashboard"
      />

      <IntelligentRefactor />
    </div>
  )
}

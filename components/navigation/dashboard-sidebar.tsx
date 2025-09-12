"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Home, Code, FolderOpen, Shield, Zap, GitCompare, Settings, Menu, X, ChevronRight } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
    description: "Overview and analytics",
  },
  {
    title: "Projects",
    href: "/dashboard/projects",
    icon: FolderOpen,
    description: "Manage your code projects",
  },
  {
    title: "Analyze Code",
    href: "/dashboard/analyze",
    icon: Code,
    description: "Run code analysis",
  },
  {
    title: "AI Features",
    items: [
      {
        title: "Code Review",
        href: "/dashboard/code-review",
        icon: Shield,
        description: "Automated code review",
        badge: "AI",
      },
      {
        title: "Refactoring",
        href: "/dashboard/refactoring",
        icon: Zap,
        description: "Intelligent refactoring",
        badge: "AI",
      },
      {
        title: "Model Comparison",
        href: "/dashboard/comparison",
        icon: GitCompare,
        description: "Compare AI models",
        badge: "AI",
      },
    ],
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    description: "Account and preferences",
  },
]

export function DashboardSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>(["AI Features"])
  const pathname = usePathname()

  const toggleSection = (title: string) => {
    setExpandedSections((prev) => (prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]))
  }

  const isActive = (href: string) => {
    return pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">GX</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            GrokXQ
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => (
          <div key={item.title}>
            {item.href ? (
              // Single navigation item
              <Link
                href={item.href}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group",
                  isActive(item.href)
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50",
                )}
                onClick={() => setIsOpen(false)}
              >
                <item.icon className="h-5 w-5" />
                <div className="flex-1">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs text-slate-500 group-hover:text-slate-400">{item.description}</div>
                </div>
              </Link>
            ) : (
              // Section with subitems
              <div>
                <button
                  onClick={() => toggleSection(item.title)}
                  className="flex items-center justify-between w-full px-3 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  <span className="font-medium">{item.title}</span>
                  <ChevronRight
                    className={cn("h-4 w-4 transition-transform", expandedSections.includes(item.title) && "rotate-90")}
                  />
                </button>
                {expandedSections.includes(item.title) && item.items && (
                  <div className="ml-4 mt-2 space-y-1">
                    {item.items.map((subItem) => (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        className={cn(
                          "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group",
                          isActive(subItem.href)
                            ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/50",
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <subItem.icon className="h-4 w-4" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm">{subItem.title}</span>
                            {subItem.badge && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/30"
                              >
                                {subItem.badge}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 group-hover:text-slate-400">{subItem.description}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  )

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-slate-800/80 backdrop-blur-sm"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-slate-900/95 backdrop-blur-sm border-r border-slate-700/50">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-900/95 backdrop-blur-sm border-r border-slate-700/50 z-50 md:hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
              <span className="text-lg font-semibold text-white">Menu</span>
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <SidebarContent />
          </div>
        </>
      )}
    </>
  )
}

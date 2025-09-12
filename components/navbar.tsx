"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { Menu, X, User } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // Get initial user
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignOut = async () => {
    if (isSigningOut) return

    setIsSigningOut(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error("Error signing out:", error)
        setIsSigningOut(false)
        return
      }
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Unexpected error during sign out:", error)
      setIsSigningOut(false)
    }
  }

  return (
    <nav className="fixed top-0 w-full z-50 navbar-glassmorphism">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className="text-2xl font-bold gradient-text cursor-pointer">GrokXQ</h1>
              </Link>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              
              
              

              {loading ? (
                <div className="flex space-x-2">
                  <div className="w-16 h-9 bg-slate-700/50 rounded animate-pulse"></div>
                  <div className="w-20 h-9 bg-slate-700/50 rounded animate-pulse"></div>
                </div>
              ) : user ? (
                <div className="flex items-center space-x-2">
                  <Link href="/dashboard">
                    <Button variant="outline" className="bg-black/20 border-white/20 text-white hover:bg-white/10">
                      <User className="h-4 w-4 mr-2" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    onClick={handleSignOut}
                    variant="ghost"
                    className="text-white hover:text-primary hover:bg-white/10"
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? "Signing Out..." : "Sign Out"}
                  </Button>
                </div>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button variant="outline" className="mr-2 bg-black/20 border-white/20 text-white hover:bg-white/10">
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button className="animate-pulse-glow bg-primary hover:bg-primary/90 text-white">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white hover:text-primary p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden navbar-glassmorphism border-t border-white/10">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <a
              href="#features"
              className="text-white hover:text-primary block px-3 py-2 rounded-md text-base font-medium"
            >
              Features
            </a>
            <a href="#demo" className="text-white hover:text-primary block px-3 py-2 rounded-md text-base font-medium">
              Demo
            </a>
            <a href="#docs" className="text-white hover:text-primary block px-3 py-2 rounded-md text-base font-medium">
              Docs
            </a>

            <div className="flex flex-col space-y-2 px-3 py-2">
              {loading ? (
                <>
                  <div className="w-full h-9 bg-slate-700/50 rounded animate-pulse"></div>
                  <div className="w-full h-9 bg-slate-700/50 rounded animate-pulse"></div>
                </>
              ) : user ? (
                <>
                  <Link href="/dashboard">
                    <Button className="w-full bg-black/20 border-white/20 text-white hover:bg-white/10">
                      <User className="h-4 w-4 mr-2" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    onClick={handleSignOut}
                    variant="ghost"
                    className="w-full text-white hover:text-primary hover:bg-white/10"
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? "Signing Out..." : "Sign Out"}
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button
                      variant="outline"
                      className="w-full bg-black/20 border-white/20 text-white hover:bg-white/10"
                    >
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button className="w-full bg-primary hover:bg-primary/90 text-white">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

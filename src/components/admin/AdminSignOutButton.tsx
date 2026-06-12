"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { createSupabaseBrowserClient } from "@/lib/supabase/browser"
import { Button } from "@/components/ui/Button"

export function AdminSignOutButton() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.replace("/admin/login")
    router.refresh()
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
      <LogOut className="h-3.5 w-3.5" />
      Sign out
    </Button>
  )
}

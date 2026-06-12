"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogIn } from "lucide-react"

import { ADMIN_EMAIL } from "@/lib/admin/config"
import { createSupabaseBrowserClient } from "@/lib/supabase/browser"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

export function AdminLoginForm() {
  const router = useRouter()
  const [email, setEmail] = React.useState(ADMIN_EMAIL)
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setLoading(true)

    const supabase = createSupabaseBrowserClient()
    const normalizedEmail = email.trim().toLowerCase()

    if (normalizedEmail !== ADMIN_EMAIL) {
      setError("This admin area is restricted to the configured AIFreshWire owner account.")
      setLoading(false)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })

    if (signInError) {
      setError("Invalid admin credentials.")
      setLoading(false)
      return
    }

    router.replace("/admin")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <div>
        <label htmlFor="admin-email" className="text-sm font-medium text-foreground-secondary">
          Admin email
        </label>
        <Input
          id="admin-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 h-12 bg-background-secondary"
          required
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-medium text-foreground-secondary">
          Password
        </label>
        <Input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 h-12 bg-background-secondary"
          required
        />
      </div>

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <Button type="submit" variant="cyan" size="lg" className="h-12 w-full font-bold" disabled={loading}>
        <LogIn className="h-4 w-4" />
        {loading ? "Signing in..." : "Sign in to Admin"}
      </Button>
    </form>
  )
}

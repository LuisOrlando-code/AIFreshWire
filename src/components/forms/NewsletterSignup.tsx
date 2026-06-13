"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { cn } from "@/lib/utils"

type NewsletterSignupProps = {
  sourcePage?: string
  compact?: boolean
  className?: string
}

export function NewsletterSignup({ sourcePage, compact = false, className }: NewsletterSignupProps) {
  const pathname = usePathname()
  const [email, setEmail] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = React.useState("")
  const [gotcha, setGotcha] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("loading")
    setMessage("")

    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        source_page: sourcePage || pathname || "unknown",
        _gotcha: gotcha,
      }),
    })

    const result = (await response.json().catch(() => ({}))) as { error?: string }

    if (!response.ok) {
      setStatus("error")
      setMessage(result.error || "Could not save your signup. Try again.")
      return
    }

    setStatus("success")
    setMessage("You're on the AIFreshWire briefing list.")
    setEmail("")
  }

  return (
    <form className={cn("space-y-3", className)} onSubmit={handleSubmit}>
      <div className={cn("flex flex-col gap-3", !compact && "sm:flex-row")}>
        <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" value={gotcha} onChange={e => setGotcha(e.target.value)} />
        <Input
          type="email"
          required
          aria-label="Email address"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-12 bg-background-secondary"
        />
        <Button type="submit" variant="cyan" size="lg" className="h-12 shrink-0 font-bold" disabled={status === "loading"}>
          {status === "loading" ? "Saving..." : "Get the daily AI brief"}
        </Button>
      </div>
      {message && (
        <p className={cn("text-sm font-medium", status === "error" ? "text-red-300" : "text-signal-green")}>
          {message}
        </p>
      )}
    </form>
  )
}

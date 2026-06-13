"use client"

import * as React from "react"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useLeadForm } from "@/hooks/useLeadForm"

export function ProWaitlistForm() {
  const { handleSubmit, isLoading, message, status } = useLeadForm({
    endpoint: "/api/pro-waitlist",
    successMessage: "You're on the AIFreshWire Pro waitlist.",
  })

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-5 sm:p-6">
      <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
      <label className="text-sm font-medium text-foreground-secondary">
        Email
        <Input name="email" type="email" required className="mt-2 h-12 bg-background-secondary" />
      </label>
      <label className="mt-4 block text-sm font-medium text-foreground-secondary">
        What would you use Pro for?
        <textarea
          name="use_case"
          className="mt-2 min-h-28 w-full rounded-md border border-border-subtle bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan"
          placeholder="Alerts, watchlists, research tracking, team briefings..."
        />
      </label>
      {message && <p className={`mt-4 text-sm ${status === "error" ? "text-red-300" : "text-signal-green"}`}>{message}</p>}
      <Button type="submit" variant="cyan" size="lg" className="mt-5 w-full font-bold" disabled={isLoading}>
        {isLoading ? "Joining..." : "Join the Pro Waitlist"}
      </Button>
    </form>
  )
}

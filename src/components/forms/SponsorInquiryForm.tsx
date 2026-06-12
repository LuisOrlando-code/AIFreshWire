"use client"

import * as React from "react"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

const inputClass = "mt-2 bg-background-secondary"
const fieldLabel = "text-sm font-medium text-foreground-secondary"
const textareaClass = "mt-2 min-h-28 w-full rounded-md border border-border-subtle bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan"

export function SponsorInquiryForm() {
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("loading")
    setMessage("")

    const form = new FormData(event.currentTarget)
    const response = await fetch("/api/sponsor-inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    })
    const result = (await response.json().catch(() => ({}))) as { error?: string }

    if (!response.ok) {
      setStatus("error")
      setMessage(result.error || "Could not send inquiry.")
      return
    }

    event.currentTarget.reset()
    setStatus("success")
    setMessage("Sponsorship inquiry received. We'll follow up with placement details.")
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={fieldLabel}>Name<Input name="name" required className={inputClass} /></label>
        <label className={fieldLabel}>Company<Input name="company" required className={inputClass} /></label>
        <label className={fieldLabel}>Email<Input name="email" type="email" required className={inputClass} /></label>
        <label className={fieldLabel}>Website<Input name="website" type="url" className={inputClass} placeholder="https://" /></label>
        <label className={fieldLabel}>
          Budget range
          <select name="budget_range" className="mt-2 h-10 w-full rounded-md border border-border-subtle bg-background-secondary px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan">
            <option value="">Select a range</option>
            <option>$500 - $1,500</option>
            <option>$1,500 - $5,000</option>
            <option>$5,000 - $10,000</option>
            <option>$10,000+</option>
          </select>
        </label>
        <label className={fieldLabel}>Campaign goal<Input name="campaign_goal" required className={inputClass} placeholder="Launch, leads, awareness..." /></label>
      </div>
      <label className={`${fieldLabel} mt-4 block`}>
        Message
        <textarea name="message" className={textareaClass} placeholder="Tell us what you want to promote and when." />
      </label>
      {message && <p className={`mt-4 text-sm ${status === "error" ? "text-red-300" : "text-signal-green"}`}>{message}</p>}
      <Button type="submit" variant="cyan" size="lg" className="mt-5 w-full font-bold" disabled={status === "loading"}>
        {status === "loading" ? "Sending..." : "Request Sponsorship Info"}
      </Button>
    </form>
  )
}

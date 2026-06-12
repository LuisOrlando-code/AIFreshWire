"use client"

import * as React from "react"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

const inputClass = "mt-2 bg-background-secondary"
const textareaClass = "mt-2 min-h-28 w-full rounded-md border border-border-subtle bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan"

export function ToolSubmissionForm() {
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("loading")
    setMessage("")

    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    payload.is_paid_submission_interest = form.has("is_paid_submission_interest") ? "true" : ""

    const response = await fetch("/api/tool-submission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    const result = (await response.json().catch(() => ({}))) as { error?: string }

    if (!response.ok) {
      setStatus("error")
      setMessage(result.error || "Could not submit tool.")
      return
    }

    event.currentTarget.reset()
    setStatus("success")
    setMessage("Tool submitted for review.")
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-foreground-secondary">Tool name<Input name="tool_name" required className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Company name<Input name="company_name" className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Website<Input name="website" type="url" required className={inputClass} placeholder="https://" /></label>
        <label className="text-sm font-medium text-foreground-secondary">Category<Input name="category" required className={inputClass} placeholder="Agent, coding, design, data..." /></label>
        <label className="text-sm font-medium text-foreground-secondary">Launch date<Input name="launch_date" type="date" className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Contact name<Input name="contact_name" required className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Contact email<Input name="contact_email" type="email" required className={inputClass} /></label>
      </div>
      <label className="mt-4 block text-sm font-medium text-foreground-secondary">
        Description
        <textarea name="description" required className={textareaClass} placeholder="What does the tool do, who is it for, and what changed?" />
      </label>
      <label className="mt-4 block text-sm font-medium text-foreground-secondary">
        Message
        <textarea name="message" className={textareaClass} placeholder="Anything else our editors should know?" />
      </label>
      <label className="mt-4 flex items-start gap-3 rounded-md border border-border-subtle bg-background-secondary/60 p-3 text-sm text-foreground-secondary">
        <input name="is_paid_submission_interest" type="checkbox" className="mt-1" />
        I am interested in disclosed paid placement if the tool is a fit.
      </label>
      {message && <p className={`mt-4 text-sm ${status === "error" ? "text-red-300" : "text-signal-green"}`}>{message}</p>}
      <Button type="submit" variant="cyan" size="lg" className="mt-5 w-full font-bold" disabled={status === "loading"}>
        {status === "loading" ? "Submitting..." : "Submit AI Tool"}
      </Button>
    </form>
  )
}

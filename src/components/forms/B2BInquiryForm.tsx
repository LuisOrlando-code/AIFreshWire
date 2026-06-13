"use client"

import * as React from "react"

import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useLeadForm } from "@/hooks/useLeadForm"

const inputClass = "mt-2 bg-background-secondary"
const textareaClass = "mt-2 min-h-28 w-full rounded-md border border-border-subtle bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan"

export function B2BInquiryForm() {
  const { handleSubmit, isLoading, message, status } = useLeadForm({
    endpoint: "/api/b2b-inquiry",
    successMessage: "B2B access request received.",
  })

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-5 sm:p-6">
      <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-foreground-secondary">Name<Input name="name" required className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Company<Input name="company" required className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Email<Input name="email" type="email" required className={inputClass} /></label>
        <label className="text-sm font-medium text-foreground-secondary">Team size<Input name="team_size" className={inputClass} placeholder="1-10, 11-50, 50+" /></label>
        <label className="text-sm font-medium text-foreground-secondary">
          Budget range
          <select name="budget_range" className="mt-2 h-10 w-full rounded-md border border-border-subtle bg-background-secondary px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal-cyan">
            <option value="">Select a range</option>
            <option>$299 - $999/mo</option>
            <option>$1,000 - $2,500/mo</option>
            <option>$2,500+/mo</option>
          </select>
        </label>
      </div>
      <label className="mt-4 block text-sm font-medium text-foreground-secondary">
        Use case
        <textarea name="use_case" required className={textareaClass} placeholder="What AI decisions do you need to make faster?" />
      </label>
      <label className="mt-4 block text-sm font-medium text-foreground-secondary">
        Message
        <textarea name="message" className={textareaClass} placeholder="Delivery preferences, topics, team context..." />
      </label>
      {message && <p className={`mt-4 text-sm ${status === "error" ? "text-red-300" : "text-signal-green"}`}>{message}</p>}
      <Button type="submit" variant="cyan" size="lg" className="mt-5 w-full font-bold" disabled={isLoading}>
        {isLoading ? "Sending..." : "Request B2B Access"}
      </Button>
    </form>
  )
}

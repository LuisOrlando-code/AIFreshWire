"use client"

import * as React from "react"

type LeadFormStatus = "idle" | "loading" | "success" | "error"

type UseLeadFormOptions = {
  endpoint: string
  successMessage: string
  transform?: (form: FormData) => Record<string, unknown>
}

export function useLeadForm({ endpoint, successMessage, transform }: UseLeadFormOptions) {
  const [status, setStatus] = React.useState<LeadFormStatus>("idle")
  const [message, setMessage] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("loading")
    setMessage("")

    const form = new FormData(event.currentTarget)
    const payload = transform ? transform(form) : Object.fromEntries(form.entries())

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = (await response.json().catch(() => ({}))) as { error?: string }

      if (!response.ok) {
        setStatus("error")
        setMessage(result.error || "Could not submit this form.")
        return
      }

      event.currentTarget.reset()
      setStatus("success")
      setMessage(successMessage)
    } catch {
      setStatus("error")
      setMessage("Network error. Please try again.")
    }
  }

  return {
    handleSubmit,
    isLoading: status === "loading",
    message,
    status,
  }
}

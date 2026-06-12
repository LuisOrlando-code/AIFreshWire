import { NextRequest, NextResponse } from "next/server"

import { asCleanString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const body = payload as { email?: unknown; source_page?: unknown }
  const email = normalizeEmail(body.email)
  const sourcePage = asCleanString(body.source_page, 120) || "unknown"

  if (!validateEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from("newsletter_subscribers").upsert(
    {
      email,
      source_page: sourcePage || "unknown",
      status: "active",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  )

  if (error && /source_page|updated_at|schema cache/i.test(error.message)) {
    const { error: fallbackError } = await supabaseAdmin.from("newsletter_subscribers").upsert(
      {
        email,
        status: "active",
      },
      { onConflict: "email" },
    )

    if (!fallbackError) {
      return NextResponse.json({ ok: true, degraded: true })
    }
  }

  if (error) {
    return NextResponse.json({ error: "Newsletter signup could not be saved." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

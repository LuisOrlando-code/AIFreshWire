import { NextRequest, NextResponse } from "next/server"

import { asOptionalString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null

  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const email = normalizeEmail(body.email)

  if (!validateEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from("pro_waitlist").upsert(
    {
      email,
      use_case: asOptionalString(body.use_case, 1200),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  )

  if (error) {
    return NextResponse.json({ error: "Pro waitlist signup could not be saved." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

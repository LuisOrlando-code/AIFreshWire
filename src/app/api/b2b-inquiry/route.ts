import { NextRequest, NextResponse } from "next/server"

import { asCleanString, asOptionalString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null

  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const name = asCleanString(body.name, 120)
  const company = asCleanString(body.company, 160)
  const email = normalizeEmail(body.email)
  const useCase = asCleanString(body.use_case, 1200)

  if (!name || !company || !validateEmail(email) || !useCase) {
    return NextResponse.json({ error: "Name, company, email, and use case are required." }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from("b2b_inquiries").insert({
    name,
    company,
    email,
    team_size: asOptionalString(body.team_size, 80),
    use_case: useCase,
    budget_range: asOptionalString(body.budget_range, 120),
    message: asOptionalString(body.message, 2000),
    status: "new",
  })

  if (error) {
    return NextResponse.json({ error: "B2B inquiry could not be saved." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

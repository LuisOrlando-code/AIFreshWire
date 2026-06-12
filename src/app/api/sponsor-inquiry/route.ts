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
  const campaignGoal = asCleanString(body.campaign_goal, 180)

  if (!name || !company || !validateEmail(email) || !campaignGoal) {
    return NextResponse.json({ error: "Name, company, email, and campaign goal are required." }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from("sponsor_inquiries").insert({
    name,
    company,
    email,
    website: asOptionalString(body.website, 240),
    budget_range: asOptionalString(body.budget_range, 120),
    campaign_goal: campaignGoal,
    message: asOptionalString(body.message, 2000),
    status: "new",
  })

  if (error) {
    return NextResponse.json({ error: "Sponsor inquiry could not be saved." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

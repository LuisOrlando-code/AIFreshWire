import { NextRequest, NextResponse } from "next/server"

import { asCleanString, asOptionalString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null

  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const toolName = asCleanString(body.tool_name, 160)
  const website = asCleanString(body.website, 240)
  const category = asCleanString(body.category, 120)
  const description = asCleanString(body.description, 2000)
  const contactName = asCleanString(body.contact_name, 120)
  const contactEmail = normalizeEmail(body.contact_email)

  if (!toolName || !website || !category || !description || !contactName || !validateEmail(contactEmail)) {
    return NextResponse.json({ error: "Tool name, website, category, description, contact name, and contact email are required." }, { status: 400 })
  }

  const paidInterest = Boolean(body.is_paid_submission_interest)

  const { error } = await supabaseAdmin.from("tool_submissions").insert({
    tool_name: toolName,
    company_name: asOptionalString(body.company_name, 160),
    website,
    category,
    description,
    launch_date: asOptionalString(body.launch_date, 40),
    contact_name: contactName,
    contact_email: contactEmail,
    is_paid_submission_interest: paidInterest,
    message: asOptionalString(body.message, 2000),
    status: paidInterest ? "sponsored_candidate" : "pending",
  })

  if (error) {
    return NextResponse.json({ error: "Tool submission could not be saved." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

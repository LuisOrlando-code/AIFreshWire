import { NextRequest, NextResponse } from "next/server"

import { checkRateLimit } from "@/lib/api/rateLimit"
import { asOptionalString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(request, "pro-waitlist", { maxRequests: 5, windowMs: 10 * 60 * 1000 });
  if (!rateLimit.success) {
    return NextResponse.json({ error: rateLimit.message }, { status: 429 });
  }

  const text = await request.text().catch(() => "");
  if (text.length > 3000) {
    return NextResponse.json({ error: "Payload too large." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body._gotcha) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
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

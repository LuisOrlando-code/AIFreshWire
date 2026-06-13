import { NextRequest, NextResponse } from "next/server"

import { checkRateLimit } from "@/lib/api/rateLimit"
import { asCleanString, normalizeEmail, validateEmail } from "@/lib/forms/leadValidation"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(request, "newsletter", { maxRequests: 5, windowMs: 10 * 60 * 1000 });
  if (!rateLimit.success) {
    return NextResponse.json({ error: rateLimit.message }, { status: 429 });
  }

  const text = await request.text().catch(() => "");
  if (text.length > 2000) {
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

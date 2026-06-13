import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { checkRateLimit } from '@/lib/api/rateLimit'

export async function POST(request: NextRequest) {
  // Rate limit: Max 20 reports per IP per 5 minutes
  const rateLimit = await checkRateLimit(request, "csp-report", { maxRequests: 20, windowMs: 5 * 60 * 1000 });
  if (!rateLimit.success) {
    return new NextResponse(null, { status: 429 });
  }

  try {
    const rawBody = await request.text()
    
    // Very basic size limit (100KB)
    if (rawBody.length > 100 * 1024) {
      return new NextResponse(null, { status: 413 })
    }

    let report;
    try {
      report = JSON.parse(rawBody)
    } catch {
      return new NextResponse(null, { status: 400 })
    }

    // Extract useful fields, avoiding logging sensitive cookies/headers that might somehow be in a generic payload (though CSP reports usually don't have them)
    const cspReport = report['csp-report']
    if (cspReport) {
      const violationInfo = {
        'document-uri': cspReport['document-uri'],
        'referrer': cspReport['referrer'],
        'violated-directive': cspReport['violated-directive'],
        'effective-directive': cspReport['effective-directive'],
        'original-policy': cspReport['original-policy'],
        'disposition': cspReport['disposition'],
        'blocked-uri': cspReport['blocked-uri'],
        'line-number': cspReport['line-number'],
        'column-number': cspReport['column-number'],
        'source-file': cspReport['source-file'],
        'status-code': cspReport['status-code'],
      }
      
      console.warn('[CSP Violation]', JSON.stringify(violationInfo))
    }

    return new NextResponse(null, { status: 204 })
  } catch {
    // Return 204 even on error to avoid giving attackers insight
    console.error('[CSP Report Error] Failed to process report')
    return new NextResponse(null, { status: 204 })
  }
}

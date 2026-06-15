import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // 1. Admin Route Protection
  if (request.nextUrl.pathname.startsWith('/admin') && !request.nextUrl.pathname.startsWith('/admin/login')) {
    // Check if the user has a Supabase auth token cookie.
    // This is a fast, preliminary check to return a 307 redirect before Next.js streams the page.
    const hasSessionCookie = request.cookies.getAll().some(c => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'))
    if (!hasSessionCookie) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  // 2. CSP Nonce Generation
  // Using UUID directly as nonce since it's cryptographically secure and works in Edge runtime
  const nonce = crypto.randomUUID()
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://*.supabase.co'
  const supabaseDomain = supabaseUrl.replace('https://', '')
  const isProd = process.env.NODE_ENV === 'production'

  const googleAdSources = [
    'https://pagead2.googlesyndication.com',
    'https://tpc.googlesyndication.com',
    'https://googleads.g.doubleclick.net',
    'https://partner.googleadservices.com',
    'https://pagead2.googleadservices.com',
    'https://www.googletagservices.com',
  ].join(' ')

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://s3.tradingview.com https://www.tradingview.com https://va.vercel-scripts.com ${googleAdSources} ${isProd ? '' : "'unsafe-eval'"};
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https:;
    font-src 'self' data: https://fonts.gstatic.com;
    connect-src 'self' ${supabaseUrl} wss://${supabaseDomain} https://vitals.vercel-insights.com https://va.vercel-scripts.com ${googleAdSources} https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google;
    frame-src 'self' https://s3.tradingview.com https://www.tradingview.com https://www.tradingview-widget.com ${googleAdSources} https://ep2.adtrafficquality.google https://www.google.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    report-uri /api/csp-report;
  `.replace(/\s{2,}/g, ' ').trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  // Use Report-Only for now as per instructions
  requestHeaders.set('Content-Security-Policy-Report-Only', cspHeader)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  
  response.headers.set('Content-Security-Policy-Report-Only', cspHeader)
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (static assets)
     * - OG images and icons
     */
    '/((?!api|_next/static|_next/image|favicon|sitemap|robots|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

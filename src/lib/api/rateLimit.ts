import { NextRequest } from 'next/server';

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

// NOTE: This in-memory store is a temporary fallback.
// In a serverless environment (like Vercel), this state may reset, 
// duplicate across instances, or clear on cold starts.
// Future Upgrade Path: Replace this with Upstash Redis or Vercel KV for persistent rate limiting.
const ipCache = new Map<string, RateLimitEntry>();
const emailCache = new Map<string, RateLimitEntry>();

export function getClientIp(req: NextRequest): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  return 'unknown';
}

async function hashString(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function checkRateLimit(
  req: NextRequest,
  routeIdentifier: string,
  options: {
    maxRequests: number;
    windowMs: number;
    email?: string;
  }
): Promise<{ success: boolean; message?: string }> {
  const now = Date.now();
  const rawIp = getClientIp(req);
  const hashedIp = await hashString(`${routeIdentifier}:${rawIp}`);

  // IP Check
  let ipEntry = ipCache.get(hashedIp);
  if (!ipEntry || ipEntry.resetAt < now) {
    ipEntry = { count: 0, resetAt: now + options.windowMs };
  }
  
  if (ipEntry.count >= options.maxRequests) {
    return { success: false, message: 'Too many requests from this IP. Please try again later.' };
  }
  
  ipEntry.count += 1;
  ipCache.set(hashedIp, ipEntry);

  // Email Check
  if (options.email) {
    const hashedEmail = await hashString(`${routeIdentifier}:${options.email.toLowerCase()}`);
    let emailEntry = emailCache.get(hashedEmail);
    if (!emailEntry || emailEntry.resetAt < now) {
      emailEntry = { count: 0, resetAt: now + options.windowMs };
    }
    
    if (emailEntry.count >= options.maxRequests) {
      return { success: false, message: 'Too many requests for this email. Please try again later.' };
    }
    
    emailEntry.count += 1;
    emailCache.set(hashedEmail, emailEntry);
  }

  // Cleanup old entries randomly to prevent memory leak
  if (Math.random() < 0.05) {
    for (const [key, val] of ipCache.entries()) {
      if (val.resetAt < now) ipCache.delete(key);
    }
    for (const [key, val] of emailCache.entries()) {
      if (val.resetAt < now) emailCache.delete(key);
    }
  }

  return { success: true };
}

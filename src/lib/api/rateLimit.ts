import { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

// --- In-Memory Fallback ---
const ipCache = new Map<string, RateLimitEntry>();
const emailCache = new Map<string, RateLimitEntry>();

// --- Upstash Redis Setup ---
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

// Cache limiters by windowMs and maxRequests so we don't recreate them on every request
const limiters = new Map<string, Ratelimit>();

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
  
  if (redis) {
    // --- Upstash Path ---
    const windowSeconds = Math.ceil(options.windowMs / 1000);
    const key = `${options.maxRequests}:${windowSeconds}`;
    
    let limiter = limiters.get(key);
    if (!limiter) {
      limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(options.maxRequests, `${windowSeconds} s`),
        analytics: true,
      });
      limiters.set(key, limiter);
    }
    
    const { success: ipSuccess } = await limiter.limit(hashedIp);
    if (!ipSuccess) {
      return { success: false, message: 'Too many requests from this IP. Please try again later.' };
    }
    
    if (options.email) {
      const hashedEmail = await hashString(`${routeIdentifier}:${options.email.toLowerCase()}`);
      const { success: emailSuccess } = await limiter.limit(hashedEmail);
      if (!emailSuccess) {
        return { success: false, message: 'Too many requests for this email. Please try again later.' };
      }
    }
    
    return { success: true };
  }

  // --- Fallback Path ---
  let ipEntry = ipCache.get(hashedIp);
  if (!ipEntry || ipEntry.resetAt < now) {
    ipEntry = { count: 0, resetAt: now + options.windowMs };
  }
  
  if (ipEntry.count >= options.maxRequests) {
    return { success: false, message: 'Too many requests from this IP. Please try again later.' };
  }
  
  ipEntry.count += 1;
  ipCache.set(hashedIp, ipEntry);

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

  // Cleanup old entries randomly to prevent memory leak in fallback mode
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

type RateBucket = { count: number; resetAt: number }

// In-memory sliding window per server instance. Good enough to blunt casual guessing
// without a write to the database on every lookup.
const globalForRateLimits = globalThis as unknown as { rateLimitBuckets?: Map<string, RateBucket> }
const buckets = globalForRateLimits.rateLimitBuckets ?? new Map<string, RateBucket>()
globalForRateLimits.rateLimitBuckets = buckets

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number }

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()

  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfterSeconds: 0 }
  }

  existing.count += 1
  if (existing.count > limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) }
  }
  return { ok: true, retryAfterSeconds: 0 }
}

export function clientIpFromHeaders(headers: Headers) {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown'
  return headers.get('x-real-ip')?.trim() || 'unknown'
}

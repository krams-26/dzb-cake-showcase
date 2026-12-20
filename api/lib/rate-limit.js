/**
 * Limiteur de débit en mémoire, par instance.
 * Suffisant pour freiner les tentatives répétées sur une fonction serverless ;
 * en auto-hébergement, un limiteur partagé (reverse proxy / Redis) reste préférable.
 */
const buckets = new Map()
const MAX_TRACKED_KEYS = 5000

function prune(now) {
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key)
  }
  if (buckets.size > MAX_TRACKED_KEYS) {
    const oldest = buckets.keys().next().value
    if (oldest !== undefined) buckets.delete(oldest)
  }
}

export function getClientIp(req) {
  const forwarded = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim()
  return forwarded || req.socket?.remoteAddress || 'unknown'
}

/**
 * @returns {{ ok: boolean, retryAfterSeconds: number }}
 */
export function checkRateLimit({ key, limit, windowMs }) {
  const now = Date.now()
  const entry = buckets.get(key)
  if (!entry || entry.resetAt <= now) {
    if (buckets.size > MAX_TRACKED_KEYS) prune(now)
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfterSeconds: 0 }
  }
  entry.count += 1
  if (entry.count > limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) }
  }
  return { ok: true, retryAfterSeconds: 0 }
}

export function resetRateLimit(key) {
  buckets.delete(key)
}

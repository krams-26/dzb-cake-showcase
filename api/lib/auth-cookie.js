import { createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'dzb_staff_session'
const MAX_AGE_SECONDS = 8 * 60 * 60
const MIN_SECRET_LENGTH = 32

function signingKey() {
  const secret = process.env.SESSION_SECRET || ''
  return secret.length >= MIN_SECRET_LENGTH ? secret : null
}

function sign(payload, key) {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

function parseCookies(header) {
  const out = {}
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    const name = part.slice(0, index).trim()
    if (!name) continue
    try {
      out[name] = decodeURIComponent(part.slice(index + 1).trim())
    } catch {
      /* cookie malformé ignoré */
    }
  }
  return out
}

function isSecureDeployment() {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
}

/** Crée un jeton de session signé (HMAC-SHA256). Renvoie null si le secret est absent ou trop court. */
export function createSessionToken(user) {
  const key = signingKey()
  if (!key) return null
  const payload = {
    sub: String(user.id),
    email: String(user.email),
    role: user.role === 'admin' ? 'admin' : 'staff',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body, key)}`
}

export function verifySessionToken(token) {
  const key = signingKey()
  if (!key || typeof token !== 'string' || token.length > 2048) return null
  const separator = token.indexOf('.')
  if (separator <= 0) return null
  const body = token.slice(0, separator)
  const signature = token.slice(separator + 1)
  if (!safeEqual(signature, sign(body, key))) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (!payload || typeof payload !== 'object') return null
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) return null
    if (payload.role !== 'staff' && payload.role !== 'admin') return null
    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') return null
    return { id: payload.sub, email: payload.email, role: payload.role }
  } catch {
    return null
  }
}

export function getSession(req) {
  const cookies = parseCookies(req.headers?.cookie)
  const token = cookies[COOKIE]
  if (!token) return null
  return verifySessionToken(token)
}

export function getSessionEmail(req) {
  return getSession(req)?.email ?? null
}

export function setSessionCookie(res, token) {
  const secure = isSecureDeployment() ? '; Secure' : ''
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}${secure}`,
  )
}

export function clearSessionCookie(res) {
  const secure = isSecureDeployment() ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`)
}

export function isStaff(req) {
  return Boolean(getSession(req))
}

export function requireStaffSession(req) {
  return getSession(req)
}

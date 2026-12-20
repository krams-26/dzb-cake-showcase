import bcrypt from 'bcryptjs'
import { withApi } from '../lib/handler.js'
import { readJsonBody } from '../lib/read-json-body.js'
import { setSessionCookie, createSessionToken } from '../lib/auth-cookie.js'
import { checkRateLimit, getClientIp, resetRateLimit } from '../lib/rate-limit.js'
import { loginSchema } from '../lib/validate.js'

// Hash factice : le coût bcrypt est payé même si l’e-mail est inconnu (anti-énumération).
const DUMMY_HASH = '$2b$10$nFA1jnTzZOGPLJY4tjjrqOtgpfKe.OJIz3GvpfS6PCYP7xBe8s6K6'
const GENERIC_ERROR = 'Identifiants invalides'

function staffConfig() {
  const email = String(process.env.STAFF_EMAIL || '').trim().toLowerCase()
  const passwordHash = String(process.env.STAFF_PASSWORD_HASH || '').trim()
  const role = String(process.env.STAFF_ROLE || 'staff').trim().toLowerCase() === 'admin' ? 'admin' : 'staff'
  return { email, passwordHash, role }
}

export default withApi(
  async (req, res) => {
    const ip = getClientIp(req)
    const limit = checkRateLimit({ key: `login:${ip}`, limit: 8, windowMs: 10 * 60 * 1000 })
    if (!limit.ok) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds))
      return res.status(429).json({ error: 'Trop de tentatives. Réessayez plus tard.' })
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message || 'Requête invalide' })
    }

    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return res.status(401).json({ error: GENERIC_ERROR })
    }

    const config = staffConfig()
    const configured = Boolean(
      config.email && config.passwordHash && String(process.env.SESSION_SECRET || '').length >= 32,
    )
    if (!configured) {
      // Échec fermé : aucun compte de démonstration, aucune session sans configuration explicite.
      return res.status(503).json({
        error: "L'espace équipe n'est pas activé sur ce déploiement.",
      })
    }

    const submittedEmail = parsed.data.email.toLowerCase()
    const emailMatches = submittedEmail === config.email
    let passwordMatches = false
    try {
      passwordMatches = await bcrypt.compare(
        parsed.data.password,
        emailMatches ? config.passwordHash : DUMMY_HASH,
      )
    } catch {
      passwordMatches = false
    }

    if (!emailMatches || !passwordMatches) {
      return res.status(401).json({ error: GENERIC_ERROR })
    }

    resetRateLimit(`login:${ip}`)
    const sessionToken = createSessionToken({ id: 'staff', email: config.email, role: config.role })
    if (!sessionToken) return res.status(503).json({ error: 'Session indisponible' })
    setSessionCookie(res, sessionToken)
    return res.json({ user: { id: 'staff', email: config.email, role: config.role } })
  },
  { methods: ['POST'] },
)

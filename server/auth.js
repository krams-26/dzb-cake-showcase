import session from 'express-session'
import bcrypt from 'bcryptjs'
import { query } from './db.js'
import { checkRateLimit, getClientIp, resetRateLimit } from '../api/lib/rate-limit.js'
import { loginSchema } from '../api/lib/validate.js'

// Hash factice : le coût bcrypt est payé même pour un e-mail inconnu (anti-énumération).
const DUMMY_HASH = '$2b$10$nFA1jnTzZOGPLJY4tjjrqOtgpfKe.OJIz3GvpfS6PCYP7xBe8s6K6'
const GENERIC_LOGIN_ERROR = 'Identifiants invalides'
const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000

function cookieName() {
  return process.env.SESSION_COOKIE_NAME || 'dzb.sid'
}

/**
 * @param {import('express').Application} app
 */
export function attachSession(app) {
  const isProd = process.env.NODE_ENV === 'production'
  const secret = process.env.SESSION_SECRET || ''
  if (isProd && secret.length < 32) {
    console.error('SESSION_SECRET est requis en production (minimum 32 caractères).')
    process.exit(1)
  }

  app.set('trust proxy', 1)
  app.use(
    session({
      name: cookieName(),
      secret: secret || 'dev-only-insecure-secret-change-me',
      resave: false,
      saveUninitialized: false,
      rolling: false,
      cookie: {
        httpOnly: true,
        maxAge: SESSION_MAX_AGE_MS,
        sameSite: 'lax',
        secure: isProd,
        path: '/',
      },
    }),
  )
}

export function requireStaff(req, res, next) {
  if (!req.session?.staff?.id) {
    return res.status(401).json({ error: 'Authentification requise' })
  }
  next()
}

/** À utiliser sur les routes réservées aux administrateurs. */
export function requireAdmin(req, res, next) {
  if (!req.session?.staff?.id) {
    return res.status(401).json({ error: 'Authentification requise' })
  }
  if (req.session.staff.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' })
  }
  next()
}

/**
 * @param {import('express').Application} app
 */
export function registerAuthRoutes(app) {
  app.post('/api/auth/login', async (req, res) => {
    try {
      const ip = getClientIp(req)
      const limit = checkRateLimit({ key: `login:${ip}`, limit: 8, windowMs: 10 * 60 * 1000 })
      if (!limit.ok) {
        res.setHeader('Retry-After', String(limit.retryAfterSeconds))
        return res.status(429).json({ error: 'Trop de tentatives. Réessayez plus tard.' })
      }

      const parsed = loginSchema.safeParse(req.body || {})
      if (!parsed.success) {
        return res.status(401).json({ error: GENERIC_LOGIN_ERROR })
      }

      const email = parsed.data.email.toLowerCase()
      const rows = await query(
        "SELECT id, email, password_hash, COALESCE(role, 'staff') AS role FROM staff_users WHERE email = ?",
        [email],
      )
      const row = rows[0]
      const passwordMatches = await bcrypt.compare(
        parsed.data.password,
        row?.password_hash || DUMMY_HASH,
      )
      if (!row || !passwordMatches) {
        return res.status(401).json({ error: GENERIC_LOGIN_ERROR })
      }

      const role = row.role === 'admin' ? 'admin' : 'staff'
      // Nouvelle session à chaque connexion (protection contre la fixation de session).
      req.session.regenerate((regenError) => {
        if (regenError) {
          console.error('[auth] session regenerate failed:', regenError.message)
          return res.status(500).json({ error: 'Erreur serveur' })
        }
        req.session.staff = { id: row.id, email: row.email, role }
        req.session.save((saveError) => {
          if (saveError) {
            console.error('[auth] session save failed:', saveError.message)
            return res.status(500).json({ error: 'Erreur serveur' })
          }
          resetRateLimit(`login:${ip}`)
          return res.json({ user: { id: row.id, email: row.email, role } })
        })
      })
    } catch (error) {
      console.error('[auth] login failed:', error?.message || error)
      res.status(500).json({ error: 'Erreur serveur' })
    }
  })

  app.post('/api/auth/logout', (req, res) => {
    const isProd = process.env.NODE_ENV === 'production'
    req.session.destroy((err) => {
      if (err) {
        console.error('[auth] logout failed:', err.message)
        return res.status(500).json({ error: 'Déconnexion impossible' })
      }
      res.clearCookie(cookieName(), { path: '/', httpOnly: true, sameSite: 'lax', secure: isProd })
      res.status(204).end()
    })
  })

  app.get('/api/auth/me', (req, res) => {
    if (!req.session?.staff?.id) {
      return res.status(401).json({ error: 'Non connecté' })
    }
    const sessionStaff = req.session.staff
    const role = sessionStaff.role === 'admin' ? 'admin' : 'staff'
    res.json({ user: { id: sessionStaff.id, email: sessionStaff.email, role } })
  })
}

import { applyCors, handleOptions, isOriginAllowed } from './cors.js'

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'no-store, max-age=0',
}

export function applySecurityHeaders(res) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(name, value)
  }
  if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload')
  }
}

/**
 * Enveloppe commune à toutes les Serverless Functions :
 * en-têtes de sécurité, CORS allowlist, contrôle d’origine, méthodes autorisées
 * et réponse d’erreur générique (aucun détail interne exposé).
 */
export function withApi(handler, { methods = ['GET'] } = {}) {
  return async function apiHandler(req, res) {
    applySecurityHeaders(res)
    if (handleOptions(req, res)) return

    if (!isOriginAllowed(req)) {
      return res.status(403).json({ error: 'Origine non autorisée' })
    }
    applyCors(req, res)

    const method = (req.method || 'GET').toUpperCase()
    if (!methods.includes(method)) {
      res.setHeader('Allow', [...methods, 'OPTIONS'].join(', '))
      return res.status(405).json({ error: 'Méthode non autorisée' })
    }

    try {
      return await handler(req, res)
    } catch (error) {
      console.error('[api] unhandled error:', error?.message || error)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Erreur serveur' })
      }
    }
  }
}

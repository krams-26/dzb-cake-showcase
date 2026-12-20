/**
 * CORS strict : en production le site et l’API partagent la même origine.
 * Seules les origines explicitement configurées (FRONTEND_ORIGIN, ALLOWED_ORIGINS)
 * ou l’origine de la requête elle-même reçoivent les en-têtes CORS.
 */
function configuredOrigins() {
  return [process.env.FRONTEND_ORIGIN, process.env.ALLOWED_ORIGINS]
    .filter(Boolean)
    .join(',')
    .split(',')
    .map((value) => value.trim().replace(/\/$/, ''))
    .filter(Boolean)
}

export function isOriginAllowed(req) {
  const origin = req?.headers?.origin
  if (!origin) return true
  let host
  try {
    host = new URL(origin).host
  } catch {
    return false
  }
  if (host === req.headers?.host) return true
  return configuredOrigins().includes(origin.replace(/\/$/, ''))
}

export function applyCors(req, res) {
  const origin = req?.headers?.origin
  if (!origin || !isOriginAllowed(req)) return
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Max-Age', '600')
}

export function handleOptions(req, res) {
  if (req.method !== 'OPTIONS') return false
  if (!isOriginAllowed(req)) {
    res.status(403).json({ error: 'Origine non autorisée' })
    return true
  }
  applyCors(req, res)
  res.status(204).end()
  return true
}

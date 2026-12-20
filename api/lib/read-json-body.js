const MAX_BODY_BYTES = 16 * 1024

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

/**
 * Lit un corps JSON avec une taille maximale stricte (16 Ko).
 * Lève une erreur munie d’un `status` HTTP (400 / 413).
 */
export async function readJsonBody(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return {}

  if (req.body != null && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    let serialized = ''
    try {
      serialized = JSON.stringify(req.body)
    } catch {
      throw httpError(400, 'JSON invalide')
    }
    if (serialized.length > MAX_BODY_BYTES) throw httpError(413, 'Requête trop volumineuse')
    return req.body
  }

  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      throw httpError(413, 'Requête trop volumineuse')
    }
    if (!req.body) return {}
    try {
      return JSON.parse(req.body)
    } catch {
      throw httpError(400, 'JSON invalide')
    }
  }

  const contentType = String(req.headers?.['content-type'] || '')
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    throw httpError(415, 'Content-Type application/json requis')
  }

  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let settled = false

    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }

    req.on('data', (chunk) => {
      if (settled) return
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      total += buffer.length
      if (total > MAX_BODY_BYTES) {
        fail(httpError(413, 'Requête trop volumineuse'))
        req.destroy()
        return
      }
      chunks.push(buffer)
    })
    req.on('end', () => {
      if (settled) return
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        const parsed = raw ? JSON.parse(raw) : {}
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          fail(httpError(400, 'Objet JSON attendu'))
          return
        }
        settled = true
        resolve(parsed)
      } catch {
        fail(httpError(400, 'JSON invalide'))
      }
    })
    req.on('error', () => fail(httpError(400, 'Lecture de la requête impossible')))
  })
}

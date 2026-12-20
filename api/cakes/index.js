import { randomUUID } from 'node:crypto'
import { CAKES } from '../lib/static-catalog.js'
import { withApi } from '../lib/handler.js'
import { isStaff } from '../lib/auth-cookie.js'
import { readJsonBody } from '../lib/read-json-body.js'
import { cakeInputSchema, validationError } from '../lib/validate.js'

export default withApi(
  async (req, res) => {
    if (req.method === 'GET') {
      const sorted = [...CAKES].sort((a, b) => a.nameFr.localeCompare(b.nameFr, 'fr'))
      res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
      return res.json(sorted)
    }

    if (!isStaff(req)) {
      return res.status(401).json({ error: 'Authentification requise' })
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message || 'Requête invalide' })
    }

    const parsed = cakeInputSchema.safeParse(body)
    if (!parsed.success) return validationError(res, parsed.error)

    // Déploiement statique : on renvoie la ressource validée sans la persister.
    return res.status(201).json({ id: randomUUID(), ...parsed.data })
  },
  { methods: ['GET', 'POST'] },
)

import { CAKES } from '../lib/static-catalog.js'
import { withApi } from '../lib/handler.js'
import { isStaff } from '../lib/auth-cookie.js'
import { readJsonBody } from '../lib/read-json-body.js'
import { cakeInputSchema, validationError } from '../lib/validate.js'

function findCake(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return null
  return CAKES.find((cake) => cake.id === id) || null
}

export default withApi(
  async (req, res) => {
    const cake = findCake(req.query?.id)

    if (req.method === 'GET') {
      if (!cake) return res.status(404).json({ error: 'Gâteau introuvable' })
      return res.json(cake)
    }

    if (!isStaff(req)) {
      return res.status(401).json({ error: 'Authentification requise' })
    }
    if (!cake) return res.status(404).json({ error: 'Gâteau introuvable' })

    if (req.method === 'DELETE') {
      return res.status(204).end()
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message || 'Requête invalide' })
    }
    const parsed = cakeInputSchema.safeParse(body)
    if (!parsed.success) return validationError(res, parsed.error)

    return res.json({ ...cake, ...parsed.data, id: cake.id })
  },
  { methods: ['GET', 'PATCH', 'DELETE'] },
)

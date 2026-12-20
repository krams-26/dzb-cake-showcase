import { withApi } from '../lib/handler.js'
import { isStaff } from '../lib/auth-cookie.js'
import { readJsonBody } from '../lib/read-json-body.js'
import { orderStatusSchema, uuidSchema, validationError } from '../lib/validate.js'

export default withApi(
  async (req, res) => {
    if (!isStaff(req)) return res.status(401).json({ error: 'Authentification requise' })

    const id = req.query?.id
    if (!uuidSchema.safeParse(id).success) {
      return res.status(400).json({ error: 'Identifiant invalide' })
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message || 'Requête invalide' })
    }
    const parsed = orderStatusSchema.safeParse(body)
    if (!parsed.success) return validationError(res, parsed.error)

    return res.json({
      id,
      customerName: '',
      customerPhone: '',
      total: 0,
      status: parsed.data.status,
      createdAt: new Date().toISOString(),
      items: '[]',
    })
  },
  { methods: ['PATCH'] },
)

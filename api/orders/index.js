import { randomUUID } from 'node:crypto'
import { CAKES } from '../lib/static-catalog.js'
import { withApi } from '../lib/handler.js'
import { isStaff } from '../lib/auth-cookie.js'
import { readJsonBody } from '../lib/read-json-body.js'
import { checkRateLimit, getClientIp } from '../lib/rate-limit.js'
import { orderInputSchema, validationError } from '../lib/validate.js'

export default withApi(
  async (req, res) => {
    if (req.method === 'GET') {
      if (!isStaff(req)) return res.status(401).json({ error: 'Authentification requise' })
      return res.json([])
    }

    const ip = getClientIp(req)
    const limit = checkRateLimit({ key: `order:${ip}`, limit: 15, windowMs: 10 * 60 * 1000 })
    if (!limit.ok) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds))
      return res.status(429).json({ error: 'Trop de demandes. Réessayez dans quelques minutes.' })
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message || 'Requête invalide' })
    }

    const parsed = orderInputSchema.safeParse(body)
    if (!parsed.success) return validationError(res, parsed.error)

    // Les prix sont toujours recalculés côté serveur à partir du catalogue.
    const lines = []
    for (const item of parsed.data.items) {
      const cake = CAKES.find((entry) => entry.id === item.cakeId)
      if (!cake) return res.status(400).json({ error: 'Gâteau introuvable', fields: { items: 'Gâteau inconnu' } })
      lines.push({
        cakeId: cake.id,
        name: cake.nameFr,
        quantity: item.quantity,
        unitPrice: cake.price,
        note: item.note,
      })
    }
    const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)

    return res.status(201).json({
      id: randomUUID(),
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      deliveryDate: parsed.data.deliveryDate,
      items: JSON.stringify(lines),
    })
  },
  { methods: ['GET', 'POST'] },
)

/**
 * API REST → MySQL `dzb_cake`
 * Démarrage : npm run server (port API_PORT, défaut 8787)
 */
import './load-env.js'
import express from 'express'
import helmet from 'helmet'
import { randomUUID } from 'node:crypto'
import { query } from './db.js'
import { rowCategory, rowCake, rowOrder, rowInventory } from './map.js'
import { attachSession, registerAuthRoutes, requireStaff } from './auth.js'
import { applyCors, isOriginAllowed } from '../api/lib/cors.js'
import { checkRateLimit, getClientIp } from '../api/lib/rate-limit.js'
import {
  cakeInputSchema,
  orderInputSchema,
  orderStatusSchema,
  uuidSchema,
  validationError,
} from '../api/lib/validate.js'

const app = express()
const PORT = Number(process.env.API_PORT || 8787)

app.disable('x-powered-by')
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
  }),
)
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  if (!isOriginAllowed(req)) return res.status(403).json({ error: 'Origine non autorisée' })
  applyCors(req, res)
  next()
})

attachSession(app)
app.use(express.json({ limit: '32kb', strict: true }))

/** Un navigateur ne doit jamais pouvoir modifier l’état depuis une autre origine. */
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next()
  if (!isOriginAllowed(req)) return res.status(403).json({ error: 'Origine non autorisée' })
  next()
})

registerAuthRoutes(app)

function parseId(value) {
  const result = uuidSchema.safeParse(value)
  return result.success ? result.data : null
}

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    res.json({ ok: true })
  } catch (error) {
    console.error('[health] database check failed:', error?.message || error)
    res.status(503).json({ ok: false })
  }
})

app.get('/api/categories', async (_req, res) => {
  const rows = await query('SELECT id, name_fr, name_en, name_kr FROM categories ORDER BY id')
  res.json(rows.map(rowCategory))
})

app.get('/api/cakes', async (_req, res) => {
  const rows = await query(
    'SELECT id, category_id, name_fr, name_en, name_kr, description_fr, description_en, description_kr, price, image_url FROM cakes ORDER BY name_fr',
  )
  res.json(rows.map(rowCake))
})

app.get('/api/cakes/:id', async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Identifiant invalide' })
  const rows = await query(
    'SELECT id, category_id, name_fr, name_en, name_kr, description_fr, description_en, description_kr, price, image_url FROM cakes WHERE id = ?',
    [id],
  )
  if (!rows.length) return res.status(404).json({ error: 'Gâteau introuvable' })
  res.json(rowCake(rows[0]))
})

app.post('/api/cakes', requireStaff, async (req, res) => {
  const parsed = cakeInputSchema.safeParse(req.body)
  if (!parsed.success) return validationError(res, parsed.error)
  const b = parsed.data
  const id = randomUUID()
  await query(
    `INSERT INTO cakes (id, category_id, name_fr, name_en, name_kr, description_fr, description_en, description_kr, price, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      b.categoryId,
      b.nameFr,
      b.nameEn,
      b.nameKr,
      b.descriptionFr,
      b.descriptionEn,
      b.descriptionKr,
      b.price,
      b.imageUrl || null,
    ],
  )
  const rows = await query('SELECT * FROM cakes WHERE id = ?', [id])
  res.status(201).json(rowCake(rows[0]))
})

app.patch('/api/cakes/:id', requireStaff, async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Identifiant invalide' })
  const parsed = cakeInputSchema.safeParse(req.body)
  if (!parsed.success) return validationError(res, parsed.error)
  const b = parsed.data
  await query(
    `UPDATE cakes SET category_id = ?, name_fr = ?, name_en = ?, name_kr = ?, description_fr = ?, description_en = ?, description_kr = ?, price = ?, image_url = ? WHERE id = ?`,
    [
      b.categoryId,
      b.nameFr,
      b.nameEn,
      b.nameKr,
      b.descriptionFr,
      b.descriptionEn,
      b.descriptionKr,
      b.price,
      b.imageUrl || null,
      id,
    ],
  )
  const rows = await query('SELECT * FROM cakes WHERE id = ?', [id])
  if (!rows.length) return res.status(404).json({ error: 'Gâteau introuvable' })
  res.json(rowCake(rows[0]))
})

app.delete('/api/cakes/:id', requireStaff, async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Identifiant invalide' })
  await query('DELETE FROM cakes WHERE id = ?', [id])
  res.status(204).end()
})

app.get('/api/orders', requireStaff, async (_req, res) => {
  const rows = await query(
    'SELECT id, customer_name, customer_phone, total, status, created_at, delivery_date, items FROM orders ORDER BY created_at DESC',
  )
  res.json(rows.map(rowOrder))
})

app.post('/api/orders', async (req, res) => {
  const ip = getClientIp(req)
  const limit = checkRateLimit({ key: `order:${ip}`, limit: 15, windowMs: 10 * 60 * 1000 })
  if (!limit.ok) {
    res.setHeader('Retry-After', String(limit.retryAfterSeconds))
    return res.status(429).json({ error: 'Trop de demandes. Réessayez dans quelques minutes.' })
  }

  const parsed = orderInputSchema.safeParse(req.body)
  if (!parsed.success) return validationError(res, parsed.error)
  const input = parsed.data

  // Prix et total recalculés côté serveur à partir de la base : le client ne les fixe jamais.
  const cakeIds = [...new Set(input.items.map((item) => item.cakeId))]
  const placeholders = cakeIds.map(() => '?').join(', ')
  const cakeRows = await query(
    `SELECT id, name_fr, price FROM cakes WHERE id IN (${placeholders})`,
    cakeIds,
  )
  const byId = new Map(cakeRows.map((row) => [row.id, row]))
  const lines = []
  for (const item of input.items) {
    const cake = byId.get(item.cakeId)
    if (!cake) return res.status(400).json({ error: 'Gâteau introuvable', fields: { items: 'Gâteau inconnu' } })
    lines.push({
      cakeId: cake.id,
      name: cake.name_fr,
      quantity: item.quantity,
      unitPrice: Number(cake.price),
      note: item.note,
    })
  }
  const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)

  const id = randomUUID()
  await query(
    `INSERT INTO orders (id, customer_name, customer_phone, total, status, created_at, delivery_date, items)
     VALUES (?, ?, ?, ?, 'pending', NOW(), ?, ?)`,
    [id, input.customerName, input.customerPhone, total, input.deliveryDate || null, JSON.stringify(lines)],
  )
  const rows = await query('SELECT * FROM orders WHERE id = ?', [id])
  res.status(201).json(rowOrder(rows[0]))
})

app.patch('/api/orders/:id', requireStaff, async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Identifiant invalide' })
  const parsed = orderStatusSchema.safeParse(req.body)
  if (!parsed.success) return validationError(res, parsed.error)
  const result = await query('UPDATE orders SET status = ? WHERE id = ?', [parsed.data.status, id])
  if (result && typeof result.affectedRows === 'number' && result.affectedRows === 0) {
    return res.status(404).json({ error: 'Commande introuvable' })
  }
  const rows = await query('SELECT * FROM orders WHERE id = ?', [id])
  if (!rows.length) return res.status(404).json({ error: 'Commande introuvable' })
  res.json(rowOrder(rows[0]))
})

app.get('/api/inventory_items', requireStaff, async (_req, res) => {
  const rows = await query(
    'SELECT id, name_fr, name_en, name_kr, quantity_label, status FROM inventory_items ORDER BY name_fr',
  )
  res.json(rows.map(rowInventory))
})

app.use((req, res) => {
  if (String(req.originalUrl || req.url || '').startsWith('/api')) {
    return res.status(404).json({ error: 'Route API introuvable' })
  }
  res.status(404).type('txt').send('Not found')
})

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Requête trop volumineuse' })
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'JSON invalide' })
  }
  console.error('[api] unhandled error:', err?.message || err)
  res.status(err?.status && err.status < 500 ? err.status : 500).json({ error: 'Erreur serveur' })
})

app.listen(PORT, () => {
  console.log(`API MySQL dzb_cake → http://127.0.0.1:${PORT}`)
})

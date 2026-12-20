import { z } from 'zod'

const MAX_PRICE = 50_000_000
const MAX_ORDER_ITEMS = 10
const MAX_ITEM_QUANTITY = 20

export const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'delivered', 'cancelled']

export const httpsUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    try {
      const url = new URL(value)
      return url.protocol === 'https:'
    } catch {
      return false
    }
  }, 'URL https requise')

const shortText = (max) => z.string().trim().min(1).max(max)

export const cakeInputSchema = z
  .object({
    categoryId: shortText(64).regex(/^[A-Za-z0-9_-]+$/, 'Catégorie invalide'),
    nameFr: shortText(120),
    nameEn: shortText(120),
    nameKr: shortText(120),
    descriptionFr: shortText(600),
    descriptionEn: shortText(600),
    descriptionKr: shortText(600),
    price: z.number().int().min(100).max(MAX_PRICE),
    imageUrl: z.union([z.literal(''), httpsUrlSchema]),
  })
  .strict()

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) }).strict()

const optionalNote = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => (value ? value : undefined))

export const orderInputSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, 'Nom trop court')
      .max(80, 'Nom trop long')
      .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s'’.-]*$/u, 'Nom invalide'),
    customerPhone: z
      .string()
      .trim()
      .min(6, 'Téléphone trop court')
      .max(24, 'Téléphone trop long')
      .regex(/^\+?[0-9][0-9\s().-]{5,22}$/, 'Téléphone invalide'),
    deliveryDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide')
      .optional()
      .or(z.literal(''))
      .transform((value) => (value ? value : undefined)),
    note: optionalNote,
    items: z
      .array(
        z
          .object({
            cakeId: z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/, 'Gâteau invalide'),
            quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
            note: optionalNote,
          })
          .strict(),
      )
      .min(1)
      .max(MAX_ORDER_ITEMS),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!value.deliveryDate) return
    const date = new Date(`${value.deliveryDate}T00:00:00Z`)
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['deliveryDate'], message: 'Date invalide' })
      return
    }
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const max = new Date(today)
    max.setUTCMonth(max.getUTCMonth() + 12)
    if (date < today) {
      ctx.addIssue({ code: 'custom', path: ['deliveryDate'], message: 'Date passée' })
    } else if (date > max) {
      ctx.addIssue({ code: 'custom', path: ['deliveryDate'], message: 'Date trop lointaine' })
    }
  })

export const loginSchema = z
  .object({
    email: z.string().trim().max(200).email('E-mail invalide'),
    password: z.string().min(8, 'Mot de passe trop court').max(200, 'Mot de passe trop long'),
  })
  .strict()

export const uuidSchema = z.string().uuid()

/** Transforme une erreur Zod en réponse 400 compacte et sans fuite d’information. */
export function validationError(res, error) {
  const fields = {}
  for (const issue of error?.issues || []) {
    const key = Array.isArray(issue.path) && issue.path.length ? issue.path.join('.') : '_'
    if (!fields[key]) fields[key] = issue.message || 'Valeur invalide'
  }
  return res.status(400).json({ error: 'Données invalides', fields })
}

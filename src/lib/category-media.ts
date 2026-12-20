import { PLACEHOLDER_CAKE_IMAGE } from './placeholder-images'

/** Visuels de couverture par catégorie (alignés sur les seeds : cat_wedding, …). */
export const CATEGORY_COVER_IMAGE: Record<string, string> = {
  cat_wedding: '/images/cake-wedding.webp',
  cat_birthday: '/images/cake-vanilla.webp',
  cat_pastry: '/images/cake-pastry.webp',
  cat_custom: '/images/cake-custom.webp',
}

/** Visuels supplémentaires pour les catégories inconnues (UUID, autre schéma, etc.). */
const EXTRA_COVER_URLS: string[] = ['/images/cake-chocolate.webp', '/images/cake-berry.webp']

const COVER_IMAGE_POOL: string[] = [...Object.values(CATEGORY_COVER_IMAGE), ...EXTRA_COVER_URLS]

function stableIndexFromId(id: string, modulo: number): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) % modulo
}

export function coverImageForCategoryId(id: string): string {
  const known = CATEGORY_COVER_IMAGE[id]
  if (known) return known
  if (!id?.trim()) return PLACEHOLDER_CAKE_IMAGE
  return COVER_IMAGE_POOL[stableIndexFromId(id.trim(), COVER_IMAGE_POOL.length)] ?? PLACEHOLDER_CAKE_IMAGE
}

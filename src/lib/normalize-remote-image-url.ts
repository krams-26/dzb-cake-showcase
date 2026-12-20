import { PLACEHOLDER_CAKE_IMAGE } from './placeholder-images'

/**
 * Normalise une URL d’image : chemins locaux same-origin ou HTTPS uniquement.
 * Tout autre schéma (javascript:, data:, http:) retombe sur l’image de repli.
 */
export function normalizeRemoteImageUrl(url: string | null | undefined): string {
  let raw = url?.trim()
  if (!raw) return PLACEHOLDER_CAKE_IMAGE

  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw.startsWith('//') ? PLACEHOLDER_CAKE_IMAGE : raw
  }
  if (raw.startsWith('//')) raw = `https:${raw}`

  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return PLACEHOLDER_CAKE_IMAGE
  }
  if (parsed.protocol !== 'https:') return PLACEHOLDER_CAKE_IMAGE
  if (/^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\])$/i.test(parsed.hostname)) {
    return PLACEHOLDER_CAKE_IMAGE
  }
  return parsed.toString()
}

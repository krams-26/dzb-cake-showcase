import React, { useState } from 'react'
import {
  FALLBACK_CAKE_IMAGE,
  PLACEHOLDER_CAKE_IMAGE,
  TERTIARY_CAKE_IMAGE,
} from '../../lib/placeholder-images'
import { normalizeRemoteImageUrl } from '../../lib/normalize-remote-image-url'

type SafeImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string
}

/**
 * Affiche une image ; en cas d’erreur de chargement, bascule vers des URLs de repli locales.
 */
function uniqueUrls(...urls: (string | undefined)[]): string[] {
  const out: string[] = []
  for (const url of urls) {
    const clean = url?.trim()
    if (clean && !out.includes(clean)) out.push(clean)
  }
  return out
}

export function SafeImage({ src, fallbackSrc, onError, alt, referrerPolicy, ...rest }: SafeImageProps) {
  const [step, setStep] = useState(0)
  const chain = uniqueUrls(
    normalizeRemoteImageUrl(src),
    fallbackSrc ? normalizeRemoteImageUrl(fallbackSrc) : undefined,
    PLACEHOLDER_CAKE_IMAGE,
    FALLBACK_CAKE_IMAGE,
    TERTIARY_CAKE_IMAGE,
  )

  const current = chain[Math.min(step, chain.length - 1)] ?? PLACEHOLDER_CAKE_IMAGE

  return (
    <img
      {...rest}
      src={current}
      alt={alt ?? ''}
      referrerPolicy={referrerPolicy ?? 'no-referrer'}
      loading={rest.loading ?? 'lazy'}
      decoding={rest.decoding ?? 'async'}
      onError={(event) => {
        if (step < chain.length - 1) setStep((value) => value + 1)
        onError?.(event)
      }}
    />
  )
}

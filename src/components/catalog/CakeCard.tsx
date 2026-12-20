import React from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@blinkdotnew/ui'
import { ShoppingBag } from 'lucide-react'
import { SafeImage } from '../ui/SafeImage'
import { useI18n } from '../../contexts/I18nContext'
import { descForLang, nameForLang } from '../../lib/catalog-i18n'
import { PLACEHOLDER_CAKE_IMAGE } from '../../lib/placeholder-images'
import type { CakeItem } from '../../types/catalog'

interface CakeCardProps {
  cake: CakeItem
  categoryLabel?: string
  onOrder: (cake: CakeItem) => void
}

export function CakeCard({ cake, categoryLabel, onOrder }: CakeCardProps) {
  const { t, language } = useI18n()
  const name = nameForLang(cake, language)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-border/80 bg-card transition-[border-color,box-shadow] duration-normal hover:border-border hover:shadow-card">
      <Link
        to="/cakes/$cakeId"
        params={{ cakeId: cake.id }}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
        aria-label={name}
      >
        <SafeImage
          src={cake.imageUrl || PLACEHOLDER_CAKE_IMAGE}
          fallbackSrc={PLACEHOLDER_CAKE_IMAGE}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        {categoryLabel ? (
          <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-foreground shadow-sm">
            {categoryLabel}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-h-[3.75rem] font-heading text-xl font-semibold leading-snug tracking-[-0.02em]">
            <Link
              to="/cakes/$cakeId"
              params={{ cakeId: cake.id }}
              className="transition-colors duration-normal hover:text-primary"
            >
              {name}
            </Link>
          </h3>
          <p className="shrink-0 text-right">
            <span className="block text-sm font-semibold tabular-nums text-foreground">
              {cake.price.toLocaleString('fr-FR')}
            </span>
            <span className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              BIF
            </span>
          </p>
        </div>

        <p className="mt-2 line-clamp-2 min-h-[2.8rem] text-sm leading-relaxed text-muted-foreground">
          {descForLang(cake, language)}
        </p>

        <div className="mt-auto flex items-center gap-3 pt-6">
          <Button
            type="button"
            size="sm"
            className="h-10 flex-1 rounded-sm font-semibold"
            onClick={() => onOrder(cake)}
          >
            <ShoppingBag className="mr-2 h-4 w-4" aria-hidden />
            {t('cakes.order')}
          </Button>
          <Link
            to="/cakes/$cakeId"
            params={{ cakeId: cake.id }}
            className="inline-flex h-10 items-center px-2 text-sm font-medium text-foreground/75 underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            {t('cake.viewDetail')}
          </Link>
        </div>
      </div>
    </article>
  )
}

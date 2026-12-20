import React from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { Button } from '@blinkdotnew/ui'
import { Check } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'

const SAFE_REF = /^[A-Za-z0-9-]{1,64}$/

export function OrderConfirmedPage() {
  const { t } = useI18n()
  const search = useSearch({ from: '/order/confirmed' }) as { id?: string }
  const reference = search.id && SAFE_REF.test(search.id) ? search.id.slice(0, 8).toUpperCase() : null

  return (
    <div className="shell flex max-w-2xl flex-col items-center py-24 text-center sm:py-32">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="h-7 w-7" aria-hidden />
      </span>
      <p className="eyebrow mt-8">{t('nav.order')}</p>
      <h1 className="display-title mt-4 text-3xl sm:text-5xl">{t('order.confirmedTitle')}</h1>
      <p className="body-copy mt-5 max-w-md">{t('order.confirmedBody')}</p>

      {reference ? (
        <p className="mt-6 inline-flex items-center gap-2 rounded-sm border border-border bg-card px-4 py-2 text-sm">
          <span className="font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {t('order.confirmedRef')}
          </span>
          <span className="font-mono text-foreground">#{reference}</span>
        </p>
      ) : null}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline" className="h-11 rounded-sm px-6 font-semibold">
          <Link to="/cakes">{t('order.backCatalog')}</Link>
        </Button>
        <Button asChild className="h-11 rounded-sm px-6 font-semibold">
          <Link to="/">{t('order.backHome')}</Link>
        </Button>
      </div>
    </div>
  )
}

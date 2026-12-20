import React, { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@blinkdotnew/ui'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { database } from '../blink/db'
import { useI18n } from '../contexts/I18nContext'
import { descForLang, nameForLang } from '../lib/catalog-i18n'
import { OrderCakeModal } from '../components/orders/OrderCakeModal'
import { SafeImage } from '../components/ui/SafeImage'
import { Skeleton } from '../components/ui/Skeleton'
import { PLACEHOLDER_CAKE_IMAGE } from '../lib/placeholder-images'
import type { CakeItem } from '../types/catalog'

export function CakeDetailPage() {
  const { cakeId } = useParams({ from: '/cakes/$cakeId' })
  const { t, language } = useI18n()
  const [orderCake, setOrderCake] = useState<CakeItem | null>(null)

  const { data: cake, isLoading, isError } = useQuery({
    queryKey: ['cake', cakeId],
    queryFn: async () => {
      const row = await database.cakes.get(cakeId)
      return row
    },
    enabled: Boolean(cakeId),
  })

  if (isLoading) {
    return (
      <div className="shell max-w-6xl py-12 sm:py-16">
        <Skeleton className="mb-8 h-5 w-40" />
        <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
          <Skeleton className="aspect-[4/5] w-full rounded-sm" />
          <div className="space-y-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </div>
    )
  }

  if (isError || !cake) {
    return (
      <div className="shell flex max-w-2xl flex-col items-center px-5 py-24 text-center sm:py-32">
        <p className="eyebrow">DzB Cake</p>
        <h1 className="display-title mt-4 text-3xl sm:text-4xl">{t('cake.notFound')}</h1>
        <p className="body-copy mt-4 max-w-md">{t('cake.notFoundDesc')}</p>
        <Button asChild variant="outline" className="mt-8 rounded-sm font-semibold">
          <Link to="/cakes">{t('cake.backToCatalog')}</Link>
        </Button>
      </div>
    )
  }

  const name = nameForLang(cake, language)

  return (
    <div className="shell max-w-6xl py-10 sm:py-14">
      <Link
        to="/cakes"
        className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t('cake.backToCatalog')}
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[1.05fr_1fr] md:items-start lg:gap-16">
        <div className="overflow-hidden rounded-sm border border-border/70 bg-muted shadow-card">
          <SafeImage
            src={cake.imageUrl || PLACEHOLDER_CAKE_IMAGE}
            fallbackSrc={PLACEHOLDER_CAKE_IMAGE}
            alt={name}
            loading="eager"
            className="aspect-[4/5] w-full object-cover md:aspect-[4/5]"
          />
        </div>

        <div className="min-w-0 md:pt-2">
          <p className="eyebrow">{t('catalog.eyebrow')}</p>
          <h1 className="display-title mt-4 text-4xl sm:text-5xl lg:text-[3.25rem]">{name}</h1>

          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-semibold tracking-tight text-primary">
              {cake.price.toLocaleString('fr-FR')}
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">BIF</span>
            <span className="ml-2 text-xs text-muted-foreground">· {t('cake.unitPrice')}</span>
          </div>

          <p className="mt-6 text-base leading-relaxed text-foreground/80 sm:text-lg">
            {descForLang(cake, language)}
          </p>

          <dl className="mt-9 divide-y divide-border border-y border-border text-sm">
            <div className="flex items-baseline justify-between gap-6 py-3.5">
              <dt className="text-muted-foreground">{t('cake.meta.delivery')}</dt>
              <dd className="text-right font-medium text-foreground">{t('cake.meta.deliveryValue')}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 py-3.5">
              <dt className="text-muted-foreground">{t('cake.meta.lead')}</dt>
              <dd className="text-right font-medium text-foreground">{t('cake.meta.leadValue')}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 py-3.5">
              <dt className="text-muted-foreground">{t('cake.meta.confirm')}</dt>
              <dd className="text-right font-medium text-foreground">{t('cake.meta.confirmValue')}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-12 rounded-sm px-6 font-semibold"
              onClick={() => setOrderCake(cake)}
            >
              <ShoppingBag className="mr-2 h-5 w-5" aria-hidden />
              {t('cake.orderCta')}
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-sm px-6 font-semibold">
              <Link to="/cakes">{t('cake.backToCatalog')}</Link>
            </Button>
          </div>
        </div>
      </div>

      <OrderCakeModal
        cake={orderCake}
        cakeDisplayName={orderCake ? nameForLang(orderCake, language) : ''}
        onClose={() => setOrderCake(null)}
      />
    </div>
  )
}

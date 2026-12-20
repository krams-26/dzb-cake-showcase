import React, { useMemo, useState } from 'react'
import { useSearch, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@blinkdotnew/ui'
import { Search } from 'lucide-react'
import { database } from '../blink/db'
import { useI18n } from '../contexts/I18nContext'
import { nameForLang } from '../lib/catalog-i18n'
import { CakeCard } from '../components/catalog/CakeCard'
import { OrderCakeModal } from '../components/orders/OrderCakeModal'
import { Skeleton } from '../components/ui/Skeleton'
import type { CakeItem } from '../types/catalog'

export function CakesPage() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const search = useSearch({ from: '/cakes' }) as { category?: string }
  const selectedCategory = search.category ?? 'all'
  const [searchQuery, setSearchQuery] = useState('')
  const [orderCake, setOrderCake] = useState<CakeItem | null>(null)

  const setSelectedCategory = (id: string) => {
    navigate({
      to: '/cakes',
      search: id === 'all' ? {} : { category: id },
      replace: true,
    })
  }

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => database.categories.list(),
  })

  const {
    data: cakes,
    isLoading: cakesLoading,
    isError: cakesError,
    refetch: refetchCakes,
  } = useQuery({
    queryKey: ['cakes'],
    queryFn: () => database.cakes.list(),
  })

  const filteredCakes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return (cakes ?? []).filter((cake) => {
      const matchesCategory = selectedCategory === 'all' || cake.categoryId === selectedCategory
      const cakeName = nameForLang(cake, language)?.toLowerCase() || ''
      const matchesSearch = !query || cakeName.includes(query)
      return matchesCategory && matchesSearch
    })
  }, [cakes, language, searchQuery, selectedCategory])

  const categoryLabel = (id: string) => {
    const match = categories?.find((category) => category.id === id)
    return match ? nameForLang(match, language) : undefined
  }

  const filterButtonClass = (active: boolean) =>
    [
      'relative cursor-pointer whitespace-nowrap px-1 pb-3 pt-1 text-sm font-medium transition-colors duration-normal',
      'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors',
      active
        ? 'text-foreground after:bg-primary'
        : 'text-muted-foreground after:bg-transparent hover:text-foreground',
    ].join(' ')

  return (
    <div className="pb-20 sm:pb-28">
      <div className="border-b border-border/70 bg-secondary/30">
        <div className="shell pb-10 pt-12 sm:pb-12 sm:pt-16">
          <p className="eyebrow">{t('catalog.eyebrow')}</p>
          <div className="mt-4 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="display-title text-4xl sm:text-5xl lg:text-[3.5rem]">{t('catalog.title')}</h1>
              <p className="body-copy mt-4">{t('cakes.subtitle')}</p>
            </div>
            <div className="relative w-full max-w-sm">
              <label htmlFor="cakes-search" className="sr-only">
                {t('cakes.searchLabel')}
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="cakes-search"
                type="search"
                autoComplete="off"
                placeholder={t('cakes.searchPlaceholder')}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-11 w-full rounded-sm border border-input bg-background pl-10 pr-4 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="shell pt-8 sm:pt-10">
        <div
          role="group"
          aria-label={t('cakes.filterLabel')}
          className="flex gap-7 overflow-x-auto border-b border-border/70 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={filterButtonClass(selectedCategory === 'all')}
          >
            {t('cakes.all')}
          </button>
          {categoriesLoading
            ? Array(4)
                .fill(0)
                .map((_, index) => <Skeleton key={index} className="mb-2 h-6 w-20" />)
            : (categories ?? []).map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={selectedCategory === category.id}
                  className={filterButtonClass(selectedCategory === category.id)}
                >
                  {nameForLang(category, language)}
                </button>
              ))}
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground" aria-live="polite">
          {filteredCakes.length === 1
            ? t('catalog.countOne')
            : t('catalog.countMany').replace('{n}', String(filteredCakes.length))}
        </p>

        {cakesLoading ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array(6)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="overflow-hidden rounded-sm border border-border/80 bg-card">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-6">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ))}
          </div>
        ) : cakesError ? (
          <div className="mt-10 rounded-sm border border-border bg-card px-6 py-14 text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">{t('catalog.errorTitle')}</h2>
            <p className="body-copy mx-auto mt-3 max-w-md">{t('catalog.errorDesc')}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-6 rounded-sm font-semibold"
              onClick={() => refetchCakes()}
            >
              {t('catalog.retry')}
            </Button>
          </div>
        ) : filteredCakes.length === 0 ? (
          <div className="mt-10 rounded-sm border border-dashed border-border px-6 py-16 text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">{t('cakes.emptyTitle')}</h2>
            <p className="body-copy mx-auto mt-3 max-w-md">{t('cakes.emptyDesc')}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-6 rounded-sm font-semibold"
              onClick={() => {
                setSelectedCategory('all')
                setSearchQuery('')
              }}
            >
              {t('cakes.showAll')}
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCakes.map((cake) => (
              <CakeCard
                key={cake.id}
                cake={cake}
                categoryLabel={categoryLabel(cake.categoryId)}
                onOrder={setOrderCake}
              />
            ))}
          </div>
        )}
      </div>

      <OrderCakeModal
        cake={orderCake}
        cakeDisplayName={orderCake ? nameForLang(orderCake, language) : ''}
        onClose={() => setOrderCake(null)}
      />
    </div>
  )
}

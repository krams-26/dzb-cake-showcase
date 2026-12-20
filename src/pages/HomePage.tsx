import React, { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@blinkdotnew/ui'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import { database } from '../blink/db'
import { coverImageForCategoryId } from '../lib/category-media'
import { nameForLang } from '../lib/catalog-i18n'
import { PLACEHOLDER_CAKE_IMAGE } from '../lib/placeholder-images'
import { SafeImage } from '../components/ui/SafeImage'
import { Skeleton } from '../components/ui/Skeleton'
import { CakeCard } from '../components/catalog/CakeCard'
import { OrderCakeModal } from '../components/orders/OrderCakeModal'
import type { CakeItem } from '../types/catalog'

const EASE = [0.22, 1, 0.36, 1] as const

const STEPS = [
  { titleKey: 'process.s1.title', descKey: 'process.s1.desc' },
  { titleKey: 'process.s2.title', descKey: 'process.s2.desc' },
  { titleKey: 'process.s3.title', descKey: 'process.s3.desc' },
]

const COMMITMENTS = [
  { titleKey: 'maison.c1.title', descKey: 'maison.c1.desc' },
  { titleKey: 'maison.c2.title', descKey: 'maison.c2.desc' },
  { titleKey: 'maison.c3.title', descKey: 'maison.c3.desc' },
]

export function HomePage() {
  const { t, language } = useI18n()
  const reduceMotion = useReducedMotion()
  const [orderCake, setOrderCake] = useState<CakeItem | null>(null)

  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => database.categories.list(),
  })

  const { data: cakes } = useQuery({
    queryKey: ['cakes'],
    queryFn: () => database.cakes.list(),
  })

  const featured = useMemo(
    () => (cakes ? [...cakes].sort((a, b) => b.price - a.price).slice(0, 3) : []),
    [cakes],
  )

  const categoryLabel = (id: string) => {
    const match = categories?.find((category) => category.id === id)
    return match ? nameForLang(match, language) : undefined
  }

  const reveal = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-80px' },
          transition: { duration: 0.55, delay, ease: EASE },
        }

  return (
    <div className="flex flex-col">
      <section className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-foreground text-background sm:min-h-[680px] lg:min-h-[720px]">
        <img
          src="/images/hero-cake.webp"
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[hsl(20_40%_8%/0.42)] lg:hidden" />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[hsl(20_45%_7%/0.94)] via-[hsl(20_42%_8%/0.74)] to-[hsl(20_40%_8%/0.1)]"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-[hsl(20_40%_7%/0.9)] to-transparent"
        />

        <div className="shell relative w-full pb-32 pt-20 lg:pb-36 lg:pt-24">
          <motion.div
            className="max-w-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
          >
            <p className="eyebrow eyebrow-on-dark">{t('hero.eyebrow')}</p>
            <h1 className="mt-6 font-heading text-[clamp(2.75rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-background">
              {t('hero.titleLine')}
              <br />
              <span className="italic font-normal text-accent">{t('hero.titleAccent')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-background/80 sm:text-lg sm:leading-relaxed">
              {t('hero.subtitle')}
            </p>
            <motion.div
              className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.15, ease: EASE }}
            >
              <Button
                asChild
                size="lg"
                className="h-12 rounded-sm bg-background px-6 text-sm font-semibold text-foreground shadow-none transition-colors hover:bg-background/90"
              >
                <Link to="/cakes">
                  {t('hero.cta')}
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <a
                href="tel:+25769000000"
                className="inline-flex h-12 items-center gap-2 rounded-sm border border-background/35 px-5 text-sm font-semibold text-background transition-colors hover:border-background/70 hover:bg-background/10"
              >
                <Phone className="h-4 w-4" aria-hidden />
                {t('hero.ctaSecondary')}
              </a>
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute inset-x-0 bottom-0 hidden border-t border-background/15 bg-[hsl(20_40%_7%/0.5)] backdrop-blur-sm md:block">
          <div className="shell flex items-center justify-between gap-6 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background/80">
            <span>{t('hero.fact1')}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
            <span>{t('hero.fact2')}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
            <span>{t('hero.fact3')}</span>
          </div>
        </div>
      </section>

      <section id="univers" className="shell py-20 sm:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">{t('univers.eyebrow')}</p>
            <h2 className="display-title mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
              {t('univers.title')}
            </h2>
          </div>
          <Link
            to="/cakes"
            className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            {t('univers.all')}
            <ArrowRight className="h-4 w-4 transition-transform duration-normal group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        {categoriesError ? (
          <p className="mt-10 text-sm text-muted-foreground">{t('featured.empty')}</p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {categoriesLoading
              ? Array(4)
                  .fill(0)
                  .map((_, index) => <Skeleton key={index} className="aspect-[4/5] w-full rounded-sm" />)
              : (categories ?? []).map((category, index) => {
                  const label = nameForLang(category, language)
                  const count = cakes?.filter((cake) => cake.categoryId === category.id).length
                  return (
                    <motion.div key={category.id} {...reveal(index * 0.06)}>
                      <Link
                        to="/cakes"
                        search={{ category: category.id }}
                        className="group relative block overflow-hidden rounded-sm bg-muted"
                      >
                        <div className="aspect-[4/5] overflow-hidden">
                          <SafeImage
                            src={coverImageForCategoryId(category.id)}
                            fallbackSrc={PLACEHOLDER_CAKE_IMAGE}
                            alt={label}
                            className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.05] motion-reduce:transition-none"
                          />
                        </div>
                        <div
                          aria-hidden
                          className="absolute inset-0 bg-gradient-to-t from-[hsl(20_40%_6%/0.88)] via-[hsl(20_40%_6%/0.18)] to-transparent"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-background">
                          <div>
                            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background/70">
                              {String(index + 1).padStart(2, '0')}
                              {typeof count === 'number'
                                ? ` — ${
                                    count === 1
                                      ? t('univers.countOne')
                                      : t('univers.countMany').replace('{n}', String(count))
                                  }`
                                : ''}
                            </span>
                            <h3 className="mt-1.5 font-heading text-2xl font-medium tracking-[-0.02em]">{label}</h3>
                          </div>
                          <span className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-background/40 transition-colors group-hover:border-background group-hover:bg-background group-hover:text-foreground">
                            <ArrowUpRight className="h-4 w-4" aria-hidden />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-secondary/40 py-20 sm:py-28">
        <div className="shell">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">{t('featured.eyebrow')}</p>
              <h2 className="display-title mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
                {t('featured.title')}
              </h2>
              <p className="body-copy mt-4 max-w-xl">{t('featured.desc')}</p>
            </div>
            <Link
              to="/cakes"
              className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              {t('featured.viewAll')}
              <ArrowRight className="h-4 w-4 transition-transform duration-normal group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.length > 0
              ? featured.map((cake, index) => (
                  <motion.div key={cake.id} {...reveal(index * 0.07)}>
                    <CakeCard
                      cake={cake}
                      categoryLabel={categoryLabel(cake.categoryId)}
                      onOrder={setOrderCake}
                    />
                  </motion.div>
                ))
              : Array(3)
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
        </div>
      </section>

      <section id="maison" className="shell py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="overflow-hidden rounded-sm bg-muted">
              <SafeImage
                src="/images/atelier.webp"
                fallbackSrc={PLACEHOLDER_CAKE_IMAGE}
                alt="Mains de pâtissier décorant un gâteau à la poche à douille dans l’atelier DzB Cake"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <p className="mt-3 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              L’atelier — Kamenge, Bujumbura
            </p>
          </div>

          <div className="max-w-xl">
            <p className="eyebrow">{t('maison.eyebrow')}</p>
            <h2 className="display-title mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">{t('maison.title')}</h2>
            <p className="mt-5 text-base leading-relaxed text-foreground/80 sm:text-lg">{t('maison.lead')}</p>

            <dl className="mt-9">
              {COMMITMENTS.map((item) => (
                <div key={item.titleKey} className="grid gap-1.5 border-t border-border py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold text-foreground">{t(item.titleKey)}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{t(item.descKey)}</dd>
                </div>
              ))}
            </dl>

            <Button asChild size="lg" variant="outline" className="mt-8 h-12 rounded-sm px-6 font-semibold">
              <Link to="/cakes">
                {t('maison.cta')}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border/70 bg-secondary/40 py-20 sm:py-28">
        <div className="shell">
          <div className="max-w-3xl">
            <p className="eyebrow">{t('process.eyebrow')}</p>
            <h2 className="display-title mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">{t('process.title')}</h2>
          </div>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-sm border border-border bg-border md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.titleKey} className="bg-background p-7 sm:p-8">
                <span className="font-heading text-4xl font-medium leading-none text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-6 font-heading text-xl font-semibold tracking-[-0.02em]">{t(step.titleKey)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(step.descKey)}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="h-12 w-fit rounded-sm px-6 font-semibold">
              <Link to="/cakes">
                {t('process.cta')}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground">
              {t('contact.desc')}{' '}
              <a
                href="tel:+25769000000"
                className="font-semibold text-foreground underline decoration-primary/50 underline-offset-4 transition-colors hover:decoration-primary"
              >
                +257 69 00 00 00
              </a>
            </p>
          </div>
        </div>
      </section>

      <OrderCakeModal
        cake={orderCake}
        cakeDisplayName={orderCake ? nameForLang(orderCake, language) : ''}
        onClose={() => setOrderCake(null)}
      />
    </div>
  )
}

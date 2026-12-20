import React, { useEffect, useMemo, useRef } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Button, toast } from '@blinkdotnew/ui'
import { X } from 'lucide-react'
import { ApiError, database } from '../../blink/db'
import { useI18n } from '../../contexts/I18nContext'
import type { CakeItem } from '../../types/catalog'

function todayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

function buildSchema(t: (k: string) => string) {
  return z.object({
    customerName: z
      .string()
      .trim()
      .min(2, t('order.name'))
      .max(80, t('order.name'))
      .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s'’.-]*$/u, t('order.name')),
    customerPhone: z
      .string()
      .trim()
      .min(6, t('order.phone'))
      .max(24, t('order.phone'))
      .regex(/^\+?[0-9][0-9\s().-]{5,22}$/, t('order.phone')),
    quantity: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : Number(value)),
      z.number({ message: t('order.qty') }).int().min(1, t('order.qty')).max(20, t('order.qty')),
    ),
    deliveryDate: z
      .string()
      .optional()
      .refine((value) => {
        if (!value) return true
        const date = new Date(`${value}T00:00:00`)
        if (Number.isNaN(date.getTime())) return false
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const max = new Date(today)
        max.setMonth(max.getMonth() + 12)
        return date >= today && date <= max
      }, t('order.date')),
    note: z.string().trim().max(500, t('order.note')).optional(),
  })
}

type FormValues = {
  customerName: string
  customerPhone: string
  quantity: number
  deliveryDate?: string
  note?: string
}

interface OrderCakeModalProps {
  cake: CakeItem | null
  cakeDisplayName: string
  onClose: () => void
}

const inputClass =
  'flex h-11 w-full rounded-sm border border-input bg-background px-3.5 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 aria-[invalid=true]:border-destructive'

export function OrderCakeModal({ cake, cakeDisplayName, onClose }: OrderCakeModalProps) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const open = Boolean(cake)
  const dialogRef = useRef<HTMLDivElement>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  const schema = useMemo(() => buildSchema(t), [t])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: {
      customerName: '',
      customerPhone: '',
      quantity: 1,
      deliveryDate: '',
      note: '',
    },
  })

  const quantity = useWatch({ control: form.control, name: 'quantity' })
  const parsedQuantity = Number(quantity)
  const estimatedTotal =
    cake && Number.isFinite(parsedQuantity) && parsedQuantity > 0 ? cake.price * parsedQuantity : cake?.price ?? 0

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => nameInputRef.current?.focus(), 30)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (!cake) throw new Error('no cake')
      const note = values.note?.trim()
      return database.orders.create({
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        deliveryDate: values.deliveryDate || undefined,
        items: [
          {
            cakeId: cake.id,
            quantity: values.quantity,
            ...(note ? { note } : {}),
          },
        ],
      })
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success(t('order.success'))
      onClose()
      form.reset()
      const id =
        created && typeof created === 'object' && 'id' in created ? String(created.id) : undefined
      navigate({ to: '/order/confirmed', search: id ? { id } : {} })
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : t('order.error')
      form.setError('root', { message })
      toast.error(message)
    },
  })

  if (!cake) return null

  const {
    register,
    formState: { errors },
  } = form

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        aria-hidden
        className="absolute inset-0 bg-foreground/65 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-lg border border-border bg-card p-6 shadow-xl animate-fade-in sm:rounded-sm sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{t('nav.order')}</p>
            <h2 id="order-modal-title" className="mt-2 font-heading text-2xl font-semibold tracking-[-0.02em]">
              {t('order.title')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {cakeDisplayName} · {t('order.subtitle')}
            </p>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} className="shrink-0" aria-label={t('order.close')}>
            <X className="h-4 w-4" aria-hidden />
          </Button>
        </div>

        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div>
            <label htmlFor="order-name" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('order.name')}
            </label>
            <input
              id="order-name"
              autoComplete="name"
              className={inputClass}
              aria-invalid={errors.customerName ? true : undefined}
              aria-describedby={errors.customerName ? 'order-name-error' : undefined}
              {...register('customerName')}
              ref={(element) => {
                register('customerName').ref(element)
                nameInputRef.current = element
              }}
            />
            {errors.customerName ? (
              <p id="order-name-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {t('order.name')}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="order-phone" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('order.phone')}
              </label>
              <input
                id="order-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+257 69 00 00 00"
                className={inputClass}
                aria-invalid={errors.customerPhone ? true : undefined}
                aria-describedby={errors.customerPhone ? 'order-phone-error' : undefined}
                {...register('customerPhone')}
              />
              {errors.customerPhone ? (
                <p id="order-phone-error" role="alert" className="mt-1.5 text-xs text-destructive">
                  {t('order.phone')}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="order-qty" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('order.qty')}
              </label>
              <input
                id="order-qty"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                className={inputClass}
                aria-invalid={errors.quantity ? true : undefined}
                aria-describedby={errors.quantity ? 'order-qty-error' : undefined}
                {...register('quantity')}
              />
              {errors.quantity ? (
                <p id="order-qty-error" role="alert" className="mt-1.5 text-xs text-destructive">
                  {t('order.qty')}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="order-date" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('order.date')}
            </label>
            <input
              id="order-date"
              type="date"
              min={todayIso()}
              className={inputClass}
              aria-invalid={errors.deliveryDate ? true : undefined}
              aria-describedby={errors.deliveryDate ? 'order-date-error' : undefined}
              {...register('deliveryDate')}
            />
            {errors.deliveryDate ? (
              <p id="order-date-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {t('order.date')}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="order-note" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('order.note')}
            </label>
            <textarea
              id="order-note"
              rows={3}
              maxLength={500}
              placeholder={t('order.notePlaceholder')}
              className={`${inputClass} h-auto min-h-[88px] resize-y py-2.5`}
              {...register('note')}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">{t('order.total')}</span>
            <span className="text-base font-semibold tabular-nums text-foreground">
              {estimatedTotal.toLocaleString('fr-FR')} <span className="text-xs font-semibold text-muted-foreground">BIF</span>
            </span>
          </div>

          {errors.root?.message ? (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {errors.root.message}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
            <Button type="button" variant="outline" className="h-11 flex-1 rounded-sm font-semibold" onClick={onClose}>
              {t('order.cancel')}
            </Button>
            <Button type="submit" className="h-11 flex-1 rounded-sm font-semibold" disabled={mutation.isPending}>
              {mutation.isPending ? t('order.sending') : t('order.submit')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

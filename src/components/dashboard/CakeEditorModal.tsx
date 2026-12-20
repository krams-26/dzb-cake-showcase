import React, { useEffect, useRef } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, toast } from '@blinkdotnew/ui'
import { X } from 'lucide-react'
import { database } from '../../blink/db'
import { useI18n } from '../../contexts/I18nContext'
import { nameForLang } from '../../lib/catalog-i18n'
import type { CakeItem, Category } from '../../types/catalog'

const httpsOrEmpty = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true
    try {
      return new URL(value).protocol === 'https:'
    } catch {
      return false
    }
  }, 'URL https requise')

const cakeFormSchema = z.object({
  categoryId: z.string().trim().min(1).max(64),
  nameFr: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  nameKr: z.string().trim().min(1).max(120),
  descriptionFr: z.string().trim().min(1).max(600),
  descriptionEn: z.string().trim().min(1).max(600),
  descriptionKr: z.string().trim().min(1).max(600),
  price: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : Number(value)),
    z.number().int().min(100).max(50_000_000),
  ),
  imageUrl: httpsOrEmpty,
})

type CakeFormValues = z.infer<typeof cakeFormSchema>

interface CakeEditorModalProps {
  open: boolean
  categories: Category[] | undefined
  initial: CakeItem | null
  onClose: () => void
}

const inputClass =
  'flex h-10 w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'

export function CakeEditorModal({ open, categories, initial, onClose }: CakeEditorModalProps) {
  const { t, language } = useI18n()
  const queryClient = useQueryClient()
  const isEdit = Boolean(initial?.id)
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  const form = useForm<CakeFormValues>({
    resolver: zodResolver(cakeFormSchema) as unknown as Resolver<CakeFormValues>,
    defaultValues: {
      categoryId: '',
      nameFr: '',
      nameEn: '',
      nameKr: '',
      descriptionFr: '',
      descriptionEn: '',
      descriptionKr: '',
      price: 10000,
      imageUrl: '',
    },
  })

  useEffect(() => {
    if (!open) return
    if (initial) {
      form.reset({
        categoryId: initial.categoryId,
        nameFr: initial.nameFr,
        nameEn: initial.nameEn,
        nameKr: initial.nameKr,
        descriptionFr: initial.descriptionFr,
        descriptionEn: initial.descriptionEn,
        descriptionKr: initial.descriptionKr,
        price: initial.price,
        imageUrl: initial.imageUrl?.startsWith('https://') ? initial.imageUrl : '',
      })
    } else {
      form.reset({
        categoryId: categories?.[0]?.id ?? '',
        nameFr: '',
        nameEn: '',
        nameKr: '',
        descriptionFr: '',
        descriptionEn: '',
        descriptionKr: '',
        price: 10000,
        imageUrl: '',
      })
    }
  }, [open, initial, categories, form])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('select, input, textarea')?.focus()
    }, 30)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const saveMutation = useMutation({
    mutationFn: async (values: CakeFormValues) => {
      const payload = {
        ...values,
        imageUrl: values.imageUrl || '/images/cake-custom.webp',
      }
      if (isEdit && initial) {
        await database.cakes.update(initial.id, payload)
      } else {
        await database.cakes.create(payload)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cakes'] })
      queryClient.invalidateQueries({ queryKey: ['cakes-admin'] })
      toast.success(t('dashboard.cakeSaved'))
      onClose()
    },
    onError: () => {
      toast.error(t('order.error'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await database.cakes.delete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cakes'] })
      queryClient.invalidateQueries({ queryKey: ['cakes-admin'] })
      toast.success(t('dashboard.cakeDeleted'))
      onClose()
    },
    onError: () => {
      toast.error(t('order.error'))
    },
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden className="absolute inset-0 bg-foreground/65 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cake-editor-title"
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-sm border border-border bg-card p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="cake-editor-title" className="font-heading text-xl font-semibold tracking-[-0.02em]">
            {isEdit ? t('dashboard.cakeForm.titleEdit') : t('dashboard.cakeForm.titleNew')}
          </h2>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} className="shrink-0" aria-label={t('dashboard.cakeForm.cancel')}>
            <X className="h-4 w-4" aria-hidden />
          </Button>
        </div>

        <form className="space-y-3" onSubmit={form.handleSubmit((v: CakeFormValues) => saveMutation.mutate(v))} noValidate>
          <div>
            <label htmlFor="cake-category" className="mb-1 block text-sm font-medium">
              {t('dashboard.cakeForm.category')}
            </label>
            <select id="cake-category" className={inputClass} {...form.register('categoryId')}>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {nameForLang(c, language)}
                </option>
              ))}
            </select>
          </div>
          {(['nameFr', 'nameEn', 'nameKr'] as const).map((field) => (
            <div key={field}>
              <label htmlFor={`cake-${field}`} className="mb-1 block text-sm font-medium">
                {t(`dashboard.cakeForm.${field}`)}
              </label>
              <input id={`cake-${field}`} className={inputClass} maxLength={120} {...form.register(field)} />
            </div>
          ))}
          {(['descriptionFr', 'descriptionEn', 'descriptionKr'] as const).map((field) => (
            <div key={field}>
              <label htmlFor={`cake-${field}`} className="mb-1 block text-sm font-medium">
                {t(`dashboard.cakeForm.${field}`)}
              </label>
              <textarea
                id={`cake-${field}`}
                className={`${inputClass} min-h-[60px] py-2`}
                maxLength={600}
                {...form.register(field)}
              />
            </div>
          ))}
          <div>
            <label htmlFor="cake-price" className="mb-1 block text-sm font-medium">
              {t('dashboard.cakeForm.price')}
            </label>
            <input
              id="cake-price"
              className={inputClass}
              type="number"
              step="1"
              min="100"
              max="50000000"
              {...form.register('price')}
            />
          </div>
          <div>
            <label htmlFor="cake-imageUrl" className="mb-1 block text-sm font-medium">
              {t('dashboard.cakeForm.imageUrl')}
            </label>
            <input
              id="cake-imageUrl"
              className={inputClass}
              type="url"
              placeholder="https://…"
              {...form.register('imageUrl')}
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" variant="outline" className="rounded-sm" onClick={onClose}>
              {t('dashboard.cakeForm.cancel')}
            </Button>
            <Button type="submit" className="rounded-sm" disabled={saveMutation.isPending}>
              {t('dashboard.cakeForm.save')}
            </Button>
            {isEdit && initial && (
              <Button
                type="button"
                variant="destructive"
                className="rounded-sm"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  if (window.confirm(t('dashboard.confirmDelete'))) deleteMutation.mutate(initial.id)
                }}
              >
                {t('dashboard.deleteCake')}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

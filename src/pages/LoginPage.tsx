// @ts-nocheck — @blinkdotnew/ui Label types conflict with React 19 in this toolchain
import React, { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button, Input, Label } from '@blinkdotnew/ui'
import { ArrowLeft, Lock } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import { useStaffAuth } from '../contexts/StaffAuthContext'

export function LoginPage() {
  const { t } = useI18n()
  const { login } = useStaffAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    try {
      await login(email.trim(), password)
      await navigate({ to: '/dashboard', replace: true })
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t('login.error'))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-foreground lg:block">
        <img
          src="/images/atelier.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[hsl(20_45%_7%/0.95)] via-[hsl(20_42%_8%/0.6)] to-[hsl(20_42%_8%/0.35)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-background">
          <Link to="/" className="w-fit font-heading text-2xl font-semibold tracking-[-0.03em]">
            DzB Cake
          </Link>
          <div className="max-w-md">
            <p className="eyebrow eyebrow-on-dark">{t('nav.staffLogin')}</p>
            <p className="mt-5 font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.03em]">
              {t('maison.title')}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-background/70">{t('login.subtitle')}</p>
          </div>
        </div>
      </aside>

      <div className="flex flex-col justify-center px-5 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            DzB Cake
          </Link>

          <div className="mt-8 lg:mt-0">
            <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-secondary text-primary">
              <Lock className="h-5 w-5" aria-hidden />
            </span>
            <h1 className="display-title mt-6 text-3xl sm:text-4xl">{t('login.title')}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t('login.subtitle')}</p>
          </div>

          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="staff-email">{t('login.email')}</Label>
              <Input
                id="staff-email"
                type="email"
                autoComplete="username"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-sm"
                aria-invalid={error ? true : undefined}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-password">{t('login.password')}</Label>
              <Input
                id="staff-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-sm"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
              />
            </div>
            {error ? (
              <p
                id="login-error"
                role="alert"
                className="rounded-sm border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            ) : null}
            <Button type="submit" className="h-11 rounded-sm font-semibold" disabled={pending}>
              {pending ? t('login.pending') : t('login.submit')}
            </Button>
            <Button type="button" variant="ghost" className="h-10 font-medium" asChild>
              <Link to="/">{t('order.backHome')}</Link>
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

// @ts-nocheck — @blinkdotnew/ui prop types conflict with React 19 / r3f in this toolchain
import React, { useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  Persona,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@blinkdotnew/ui'
import { Check, ChevronDown, LayoutDashboard, LogOut, Menu, Phone } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import { useStaffAuth } from '../../contexts/StaffAuthContext'

const LANGUAGES = [
  { code: 'fr', short: 'FR' },
  { code: 'en', short: 'EN' },
  { code: 'kr', short: 'KR' },
] as const

function BrandWordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="DzB Cake — Accueil"
      className="flex min-w-0 cursor-pointer items-center gap-3 rounded-sm"
    >
      <span className="font-heading text-[1.6rem] font-semibold leading-none tracking-[-0.035em] text-foreground">
        DzB Cake
      </span>
      <span aria-hidden className="hidden h-4 w-px bg-border sm:block" />
      <span className="hidden text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-muted-foreground sm:block">
        Bujumbura
      </span>
    </Link>
  )
}

export function Navbar() {
  const { setLanguage, t, language } = useI18n()
  const { isStaff, staff, logout } = useStaffAuth()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`)

  const desktopLinkClass = (active: boolean) =>
    [
      'relative cursor-pointer rounded-sm px-1 py-2 text-sm font-medium transition-colors duration-normal',
      active
        ? 'text-foreground after:absolute after:inset-x-1 after:-bottom-[1px] after:h-0.5 after:bg-primary'
        : 'text-foreground/70 hover:text-foreground',
    ].join(' ')

  const mobileNavLinkClass =
    'flex items-center justify-between border-b border-border/70 py-4 font-heading text-2xl font-medium tracking-[-0.02em] text-foreground'

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="hidden bg-primary text-primary-foreground md:block">
        <div className="shell flex h-9 items-center justify-between text-[0.6875rem] font-medium uppercase tracking-[0.2em]">
          <p>Pâtisserie artisanale — Bujumbura</p>
          <div className="flex items-center gap-6">
            <a
              href="tel:+25769000000"
              className="inline-flex items-center gap-2 rounded-sm transition-opacity hover:opacity-80"
            >
              <Phone className="h-3 w-3" aria-hidden />
              +257 69 00 00 00
            </a>
            <Link
              to={isStaff ? '/dashboard' : '/login'}
              className="text-primary-foreground/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
            >
              {isStaff ? t('nav.dashboard') : t('nav.staffLogin')}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-border/70 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
        <div className="shell flex h-[68px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-ml-2 shrink-0 md:hidden"
                  aria-label={t('nav.menu')}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[min(100vw,340px)] border-r border-border bg-background">
                <SheetHeader>
                  <SheetTitle className="text-left font-heading text-2xl font-semibold tracking-tight">
                    DzB Cake
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label="Navigation mobile" className="mt-2 flex flex-col">
                  <SheetClose asChild>
                    <Link to="/" className={mobileNavLinkClass}>
                      {t('nav.home')}
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link to="/cakes" className={mobileNavLinkClass}>
                      {t('nav.cakes')}
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <a href="/#maison" className={mobileNavLinkClass}>
                      {t('nav.maison')}
                    </a>
                  </SheetClose>
                  <SheetClose asChild>
                    <a href="/#contact" className={mobileNavLinkClass}>
                      {t('nav.contact')}
                    </a>
                  </SheetClose>
                </nav>

                <div className="mt-8">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                    {t('nav.language')}
                  </p>
                  <div className="mt-3 flex gap-2">
                    {LANGUAGES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLanguage(item.code)}
                        aria-pressed={language === item.code}
                        className={`rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                          language === item.code
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border text-foreground/75 hover:border-foreground/40'
                        }`}
                      >
                        {t(`lang.${item.code}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-2">
                  <SheetClose asChild>
                    <Button asChild className="w-full">
                      <Link to="/cakes">{t('nav.order')}</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="outline" className="w-full">
                      <Link to={isStaff ? '/dashboard' : '/login'}>
                        {isStaff ? t('nav.dashboard') : t('nav.staffLogin')}
                      </Link>
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>

            <BrandWordmark />
          </div>

          <nav aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
            <Link to="/" className={desktopLinkClass(isActive('/'))} aria-current={isActive('/') ? 'page' : undefined}>
              {t('nav.home')}
            </Link>
            <Link
              to="/cakes"
              className={desktopLinkClass(isActive('/cakes'))}
              aria-current={isActive('/cakes') ? 'page' : undefined}
            >
              {t('nav.cakes')}
            </Link>
            <a href="/#maison" className={desktopLinkClass(false)}>
              {t('nav.maison')}
            </a>
            <a href="/#contact" className={desktopLinkClass(false)}>
              {t('nav.contact')}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  aria-label={t('nav.language')}
                >
                  <span>{language.toUpperCase()}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[160px]">
                {LANGUAGES.map((item) => (
                  <DropdownMenuItem
                    key={item.code}
                    onClick={() => setLanguage(item.code)}
                    className="flex items-center justify-between gap-4"
                  >
                    <span>{t(`lang.${item.code}`)}</span>
                    {language === item.code ? <Check className="h-4 w-4 text-primary" aria-hidden /> : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button asChild size="sm" className="hidden h-9 rounded-sm px-5 sm:inline-flex">
              <Link to="/cakes">{t('nav.order')}</Link>
            </Button>

            {isStaff ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-0 hover:bg-transparent" aria-label={staff?.email || 'Compte'}>
                    <Persona name={staff?.email || 'Staff'} className="cursor-pointer" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate({ to: '/dashboard' })}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    {t('nav.dashboard')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={async () => {
                      await logout()
                      await navigate({ to: '/', replace: true })
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4 text-destructive" />
                    <span className="text-destructive">{t('nav.logout')}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}

import React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  const headingClass =
    'text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-background/50'
  const linkClass =
    'inline-flex items-center gap-1.5 text-sm text-background/80 underline-offset-4 transition-colors hover:text-background hover:underline'

  return (
    <footer id="contact" className="bg-foreground text-background">
      <div className="shell py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10">
          <div className="max-w-sm">
            <p className="font-heading text-3xl font-semibold tracking-[-0.03em] text-background">
              DzB Cake
            </p>
            <p className="mt-4 text-sm leading-relaxed text-background/70">{t('footer.tagline')}</p>
            <Link
              to="/cakes"
              className="mt-6 inline-flex items-center gap-2 rounded-sm border border-background/25 px-4 py-2.5 text-sm font-semibold text-background transition-colors hover:border-background/60 hover:bg-background/10"
            >
              {t('nav.order')}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <nav aria-label={t('footer.nav')} className="space-y-5">
            <h2 className={headingClass}>{t('footer.nav')}</h2>
            <ul className="space-y-3">
              <li>
                <Link to="/" className={linkClass}>
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/cakes" className={linkClass}>
                  {t('nav.cakes')}
                </Link>
              </li>
              <li>
                <a href="/#maison" className={linkClass}>
                  {t('nav.maison')}
                </a>
              </li>
              <li>
                <Link to="/login" className={linkClass}>
                  {t('nav.staffLogin')}
                </Link>
              </li>
            </ul>
          </nav>

          <div className="space-y-5">
            <h2 className={headingClass}>{t('footer.service')}</h2>
            <ul className="space-y-3 text-sm text-background/80">
              <li>{t('footer.service1')}</li>
              <li>{t('footer.service2')}</li>
              <li>{t('footer.service3')}</li>
            </ul>
          </div>

          <div className="space-y-5">
            <h2 className={headingClass}>{t('footer.contact')}</h2>
            <ul className="space-y-4 text-sm text-background/80">
              <li>
                <a href="tel:+25769000000" className={linkClass}>
                  <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                  {t('footer.phone')}
                </a>
              </li>
              <li>
                <a href="mailto:contact@dzbcake.bi" className={linkClass}>
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                  {t('footer.email')}
                </a>
              </li>
              <li className="flex items-start gap-2 text-background/75">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  {t('footer.addressLine2')}
                  <br />
                  {t('footer.addressLine1')}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-background/15 pt-6 text-xs text-background/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} DzB Cake — Bujumbura. {t('footer.rights')}
          </p>
          <p className="uppercase tracking-[0.18em]">Pâtisserie artisanale</p>
        </div>
      </div>
    </footer>
  )
}

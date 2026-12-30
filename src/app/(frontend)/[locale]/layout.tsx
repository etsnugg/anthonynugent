import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Entete } from '@/components/Entete'
import { FiltreVerre } from '@/components/FiltreVerre'
import { Pied } from '@/components/Pied'
import { StylesFrais } from '@/components/StylesFrais'
import { routing } from '@/i18n/routing'
import { rubik } from '@/lib/police'
import { SITE } from '@/lib/seo'
import '@/styles/site.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { metadataBase: new URL(SITE) }
export const viewport: Viewport = { themeColor: '#FFF7D6' }

// L'intro ne joue que si la visite commence par l'accueil, une seule fois.
const INTRO = `try{if(!sessionStorage.getItem('etsnugg-visite')){sessionStorage.setItem('etsnugg-visite','1');if(/^\\/(en\\/?)?$/.test(location.pathname))document.documentElement.dataset.intro='1'}}catch(e){}`

export default async function Gabarit({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return (
    <html lang={locale} className={rubik.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
        <FiltreVerre />
        <StylesFrais />
        <NextIntlClientProvider>
          <Entete />
          <main id="contenu">{children}</main>
          <Pied />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

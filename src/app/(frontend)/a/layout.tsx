/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { FiltreVerre } from '@/components/FiltreVerre'
import { StylesFrais } from '@/components/StylesFrais'
import fr from '@/messages/fr.json'
import { rubik } from '@/lib/police'
import '@/styles/site.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Album privé – Etsnugg Corp', robots: { index: false, follow: false, noarchive: true }, referrer: 'no-referrer' }
export default function Gabarit({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={rubik.variable}><body className="encre">
      <FiltreVerre />
      <StylesFrais />
      <NextIntlClientProvider locale="fr" messages={{ galerie: fr.galerie, prive: fr.prive }}>
        <header className="entete-prive"><a href="/" aria-label="Etsnugg Corp, accueil"><img src="/logo/gg-3d-or.webp" alt="" width={80} height={40} /></a></header>
        <main>{children}</main>
      </NextIntlClientProvider>
    </body></html>
  )
}

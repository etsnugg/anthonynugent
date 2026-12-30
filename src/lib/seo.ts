import type { Metadata } from 'next'

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
export function meta(langue: string, chemin: string, titre: string, description: string, opt: { image?: number; seulFr?: boolean } = {}): Metadata {
  const p = chemin === '/' ? '' : chemin
  const fr = p || '/', en = `/en${p}`
  const t = titre.includes('Etsnugg') ? titre : `${titre} – Etsnugg Corp`
  return {
    title: t, description,
    alternates: { canonical: langue === 'en' ? en : fr, languages: opt.seulFr ? undefined : { fr, en, 'x-default': fr } },
    openGraph: { title: t, description, type: 'website', siteName: 'Etsnugg Corp', locale: langue === 'en' ? 'en_GB' : 'fr_FR', images: opt.image ? [`/img/${opt.image}/1280`] : undefined },
  }
}

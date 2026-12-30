import type { MetadataRoute } from 'next'
import { galeriePublique, projets } from '@/lib/donnees'
import { SITE } from '@/lib/seo'
import { UNIVERS } from '@/lib/univers'

export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ albums }, liste] = await Promise.all([galeriePublique('fr'), projets()])
  const deux = ['', '/prestations', '/galerie', '/formules', '/faq', '/biographie', '/devis', ...UNIVERS.filter((u) => u.anglais).map((u) => `/prestations/${u.cle}`), ...albums.map((a) => `/galerie/${a.slug}`)]
  const fr = ['/projets', ...UNIVERS.filter((u) => !u.anglais).map((u) => `/prestations/${u.cle}`), ...liste.map((p) => `/projets/${p.slug}`)]
  return [...deux.flatMap((c) => [`${SITE}${c}`, `${SITE}/en${c}`]), ...fr.map((c) => `${SITE}${c}`)].map((url) => ({ url }))
}

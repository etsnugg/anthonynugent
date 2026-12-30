import { getTranslations } from 'next-intl/server'
import { Galerie } from '@/components/Galerie'
import { galeriePublique, jourLocal } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { nomUnivers, UNIVERS } from '@/lib/univers'

type P = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'galerie' })
  return meta(locale, '/galerie', t('titre'), t('description'))
}
export default async function PageGalerie({ params, searchParams }: P) {
  const { locale } = await params
  const [t, { albums, photos }, q] = await Promise.all([getTranslations('galerie'), galeriePublique(locale), searchParams])
  const un = (c: string) => (typeof q[c] === 'string' ? (q[c] as string) : '')
  return (
    <div className="encre page-galerie">
      <header className="tete"><h1>{t('titre')}</h1><p>{t('invitation')}</p></header>
      <Galerie photos={photos} albums={albums} aujourdhui={jourLocal()} univers={UNIVERS.filter((u) => photos.some((p) => p.univers === u.cle)).map((u) => ({ cle: u.cle, nom: nomUnivers(u.cle, locale) }))} depart={{ univers: un('univers'), lieu: un('lieu') }} mois={un('mois')} />
      <p className="mention">{t('mention')}</p>
    </div>
  )
}

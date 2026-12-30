import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Grille } from '@/components/Grille'
import { Link } from '@/i18n/navigation'
import { dateLongue, galeriePublique } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { nomUnivers } from '@/lib/univers'

type P = { params: Promise<{ locale: string; album: string }> }
export async function generateMetadata({ params }: P) {
  const { locale, album } = await params
  const a = (await galeriePublique(locale)).albums.find((x) => x.slug === album)
  return a ? meta(locale, `/galerie/${a.slug}`, a.titre, a.description || `${a.titre} : ${nomUnivers(a.univers, locale)}, ${a.lieu || 'La Réunion'}. Anthony Nugent.`, { image: a.couverture?.id }) : {}
}
export default async function PageAlbum({ params }: P) {
  const { locale, album } = await params
  const [t, g] = await Promise.all([getTranslations(), galeriePublique(locale)])
  const a = g.albums.find((x) => x.slug === album)
  if (!a) notFound()
  const photos = g.photos.filter((p) => p.albumSlug === a.slug)
  return (
    <div className="encre page-galerie">
      <header className="tete"><Link className="souligne" href="/galerie">{t('galerie.retour')}</Link><h1>{a.titre}</h1><p>{[nomUnivers(a.univers, locale), a.lieu, dateLongue(a.date, locale)].filter(Boolean).join(', ')}</p>{a.description && <p className="tete-description">{a.description}</p>}</header>
      <Grille photos={photos} />
      {photos.some((p) => p.telechargeable) && <p className="mention">{t('galerie.mention')}</p>}
      <p className="centre"><Link href={`/devis?univers=${a.univers}`} className="bouton or">{t('nav.devis')}</Link></p>
    </div>
  )
}

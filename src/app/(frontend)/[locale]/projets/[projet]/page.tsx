import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Grille } from '@/components/Grille'
import { Img } from '@/components/Img'
import { Link, redirect } from '@/i18n/navigation'
import { dateLongue, galeriePublique, projets } from '@/lib/donnees'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string; projet: string }> }
const charger = async (slug: string) => (await projets()).find((p) => p.slug === slug)
export async function generateMetadata({ params }: P) {
  const { projet } = await params
  const p = await charger(projet)
  return p ? meta('fr', `/projets/${p.slug}`, p.client ? `${p.titre}, ${p.client}` : p.titre, p.phrase || p.titre, { seulFr: true }) : {}
}
export default async function Projet({ params }: P) {
  const { locale, projet } = await params
  if (locale === 'en') redirect({ href: `/projets/${projet}`, locale: 'fr' })
  const [t, p, { photos, albums }] = await Promise.all([getTranslations('projets'), charger(projet), galeriePublique('fr')])
  if (!p) notFound()
  // Seules les photos d'un album public passent : une photo privée choisie par erreur reste invisible.
  const trouver = (id: unknown) => photos.find((x) => x.id === (typeof id === 'object' && id ? (id as { id: number }).id : id))
  const c = trouver(p.couverture)
  const album = albums.find((a) => a.id === p.album)
  return (
    <article className="projet">
      <section className="ouverture univers">
        {c && <div className="triptyque seul"><div><Img p={c} priorite sizes="100vw" /></div></div>}
        <div className="ouverture-texte"><h1>{p.titre}</h1><p>{[p.client, p.lieu, dateLongue(p.date, 'fr')].filter(Boolean).join(', ')}</p></div>
      </section>
      {p.phrase && <p className="accroche">{p.phrase}</p>}
      {(p.chapitres || []).map((ch, i) => {
        const im = (ch.photos || []).map(trouver).filter((x) => x !== undefined)
        return <section key={ch.id} className={`chapitre${i % 2 ? ' inverse' : ''}`}><div><h2 className="titre-section">{ch.titre}</h2><p>{ch.texte}</p></div>{im.length > 0 && <Grille photos={im} />}</section>
      })}
      <section className="appel"><div><h2>{t('similaire')}</h2>{album && <p><Link href={`/galerie/${album.slug}`}>{t('album')}</Link></p>}</div><Link href={`/devis?univers=${p.univers}`} className="bouton or">Demander un devis</Link></section>
    </article>
  )
}

import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Grille } from '@/components/Grille'
import { Img } from '@/components/Img'
import { SceneConcerts, SceneCorporate, SceneCulinaire, SceneEvents, SceneMariage, SceneSport, SceneTourisme } from '@/components/univers/Scenes'
import { TEXTES } from '@/contenu/univers'
import { Link, redirect } from '@/i18n/navigation'
import { galeriePublique } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { nomUnivers, UNIVERS } from '@/lib/univers'

type P = { params: Promise<{ locale: string; univers: string }> }
const trouver = (cle: string) => UNIVERS.find((u) => u.cle === cle)

export async function generateMetadata({ params }: P) {
  const { locale, univers } = await params
  const u = trouver(univers)
  if (!u) return {}
  const x = (locale === 'en' && TEXTES[u.cle].en) || TEXTES[u.cle].fr
  const { vitrines } = await galeriePublique(locale)
  return meta(locale, `/prestations/${u.cle}`, x.seo, x.description, { image: vitrines[u.cle]?.[0]?.id, seulFr: !u.anglais })
}

export default async function Univers({ params }: P) {
  const { locale, univers } = await params
  const u = trouver(univers)
  if (!u) notFound()
  if (locale === 'en' && !u.anglais) redirect({ href: `/prestations/${u.cle}`, locale: 'fr' })
  const [t, { vitrines, photos }] = await Promise.all([getTranslations(), galeriePublique(locale)])
  const x = (locale === 'en' && TEXTES[u.cle].en) || TEXTES[u.cle].fr
  const v = vitrines[u.cle] || []
  const paysage = v[0]?.format === 'paysage'
  const liste = UNIVERS.filter((y) => locale === 'fr' || y.anglais)
  const suivant = liste[(liste.findIndex((y) => y.cle === u.cle) + 1) % liste.length]
  const scene = {
    culinaire: <SceneCulinaire photos={v} />, 'hotellerie-tourisme': <SceneTourisme photos={v} />, corporate: <SceneCorporate photos={v} />, events: <SceneEvents photos={v} />,
    'concerts-festivals': <SceneConcerts photos={v} foule={photos.find((p) => p.repere === 'foule')} />, 'mariage-portrait': <SceneMariage photos={v} />, 'sport-bien-etre': <SceneSport photos={v} />,
  }[u.cle]
  return (
    <>
      <section className="ouverture univers">
        <div className={`triptyque${paysage ? ' seul' : ''}`}>{(paysage ? v.slice(0, 1) : v.filter((p) => p.format !== 'paysage').slice(0, 3)).map((p, i) => <div key={p.id}><Img p={p} priorite={i === 0} sizes={paysage ? '100vw' : '(max-width: 800px) 100vw, 34vw'} /></div>)}</div>
        <div className="ouverture-texte"><h1>{x.titre}</h1><p>{x.phrase}</p><Link href={`/devis?univers=${u.cle}`} className="bouton or">{t('prestations.devis')}</Link></div>
      </section>
      {v.length > 0 && scene}
      <section className="bloc comprend">
        <h2 className="titre-section">{t('prestations.comprend')}</h2>
        <dl>
          <div><dt>{locale === 'en' ? 'Time on site' : 'Durée'}</dt><dd>{x.duree}</dd></div>
          <div><dt>{locale === 'en' ? 'What you receive' : 'Livrables'}</dt><dd>{x.livrables}</dd></div>
          <div><dt>{locale === 'en' ? 'Delivery' : 'Délai'}</dt><dd>{x.delai}</dd></div>
        </dl>
      </section>
      {v.length > 0 && <section className="bloc encre"><h2 className="titre-section">{t('prestations.selection')}</h2><Grille photos={v.slice(0, 10)} /><Link className="souligne" href={`/galerie?univers=${u.cle}`}>{t('prestations.toutes')}</Link></section>}
      <section className="appel"><div><h2>{t('accueil.finTitre')}</h2><p>{t('prestations.suivant')} : <Link href={`/prestations/${suivant.cle}`}>{nomUnivers(suivant.cle, locale)}</Link></p></div><Link href={`/devis?univers=${u.cle}`} className="bouton or">{t('prestations.devis')}</Link></section>
    </>
  )
}

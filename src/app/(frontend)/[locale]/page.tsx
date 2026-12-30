import { getTranslations } from 'next-intl/server'
import { Img } from '@/components/Img'
import { IntroDiaphragme } from '@/components/IntroDiaphragme'
import { Link } from '@/i18n/navigation'
import { dateLongue, galeriePublique, projets, reglages } from '@/lib/donnees'
import { meta, SITE } from '@/lib/seo'
import { nomUnivers, UNIVERS } from '@/lib/univers'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  const { vitrines } = await galeriePublique(locale)
  return meta(locale, '/', t('titre'), t('description'), { image: vitrines['mariage-portrait']?.[4]?.id })
}

export default async function Accueil({ params }: P) {
  const { locale } = await params
  const [t, { vitrines, photos }, liste, r] = await Promise.all([getTranslations(), galeriePublique(locale), projets(), reglages()])
  const v = (u: string, i: number) => vitrines[u]?.[i] || vitrines[u]?.[0]
  const triptyque = [v('concerts-festivals', 0), v('mariage-portrait', 4), v('culinaire', 0)].filter((x) => x !== undefined)
  const univers = UNIVERS.filter((u) => (locale === 'fr' || u.anglais) && vitrines[u.cle]?.length)
  const phares = locale === 'fr' ? liste.slice(0, 3) : []
  const ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Etsnugg Corp', founder: 'Anthony Nugent', url: SITE, areaServed: 'La Réunion', sameAs: [`https://www.instagram.com/${r.instagram}/`], ...(r.telephone ? { telephone: r.telephone } : {}), ...(r.email ? { email: r.email } : {}) }
  return (
    <>
      <IntroDiaphragme />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <section className="ouverture">
        <div className="triptyque">{triptyque.map((p, i) => <div key={p.id}><Img p={p} priorite={i < 2} sizes="(max-width: 800px) 100vw, 34vw" /></div>)}</div>
        <div className="ouverture-texte">
          <h1>{t('accueil.titre')}</h1>
          <p>{t('accueil.texte')}</p>
          <div className="deux-boutons"><Link href="/devis" className="bouton or">{t('nav.devis')}</Link><Link href="/galerie" className="bouton contour">{t('accueil.voir')}</Link></div>
        </div>
      </section>

      <section className="bloc">
        <h2 className="titre-section">{t('accueil.univers')}</h2>
        <ul className={`eventail n${univers.length}`}>
          {univers.map((u) => <li key={u.cle}><Link href={`/prestations/${u.cle}`}><Img p={v(u.cle, u.cle === 'corporate' || u.cle === 'events' ? 2 : 0)!} decor sizes="(max-width: 900px) 100vw, 35vw" /><span>{nomUnivers(u.cle, locale)}</span></Link></li>)}
        </ul>
      </section>

      {phares.length > 0 && (
        <section className="bloc">
          <h2 className="titre-section">{t('accueil.projets', { n: phares.length })}</h2>
          <div className="phares">
            {phares.map((p) => {
              const c = photos.find((x) => x.id === p.couverture)
              return (
                <Link key={p.id} href={`/projets/${p.slug}`} className="phare">
                  {c && <Img p={c} decor sizes="(max-width: 900px) 100vw, 65vw" />}
                  <div><h3>{p.titre}</h3><p>{p.client}<br />{dateLongue(p.date, locale)}</p><p>{p.phrase}</p><span className="souligne">{t('accueil.lire')}</span></div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
      <section className="appel"><div><h2>{t('accueil.finTitre')}</h2><p>{t('accueil.finTexte')}</p></div><Link href="/devis" className="bouton or">{t('nav.devis')}</Link></section>
    </>
  )
}

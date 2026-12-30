import { getTranslations } from 'next-intl/server'
import { Img } from '@/components/Img'
import { TEXTES } from '@/contenu/univers'
import { Link } from '@/i18n/navigation'
import { galeriePublique } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { UNIVERS } from '@/lib/univers'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'prestations' })
  return meta(locale, '/prestations', t('titre'), t('description'))
}
export default async function Prestations({ params }: P) {
  const { locale } = await params
  const [t, { vitrines }] = await Promise.all([getTranslations('prestations'), galeriePublique(locale)])
  return (
    <>
      <header className="tete"><h1>{t('titre')}</h1><p>{t('texte')}</p></header>
      <div className="traversee">
        {UNIVERS.filter((u) => locale === 'fr' || u.anglais).map((u) => {
          const x = (locale === 'en' && TEXTES[u.cle].en) || TEXTES[u.cle].fr
          return (
            <section key={u.cle}>
              <div className="traversee-images">{(vitrines[u.cle] || []).slice(0, 2).map((p) => <Img key={p.id} p={p} sizes="(max-width: 900px) 50vw, 33vw" />)}</div>
              <div className="traversee-texte"><h2>{x.titre}</h2><p>{x.phrase}</p><Link href={`/prestations/${u.cle}`} className="bouton or">{t('entrer')}<span className="sr"> : {x.titre}</span></Link></div>
            </section>
          )
        })}
      </div>
    </>
  )
}

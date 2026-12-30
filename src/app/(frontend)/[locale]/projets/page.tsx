import { getTranslations } from 'next-intl/server'
import { Img } from '@/components/Img'
import { Link, redirect } from '@/i18n/navigation'
import { dateLongue, galeriePublique, projets } from '@/lib/donnees'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string }> }
export const generateMetadata = async () => meta('fr', '/projets', 'Projets', 'Des projets photo racontés de la demande au résultat, à La Réunion.', { seulFr: true })
export default async function Projets({ params }: P) {
  const { locale } = await params
  if (locale === 'en') redirect({ href: '/projets', locale: 'fr' })
  const [t, liste, { photos }] = await Promise.all([getTranslations(), projets(), galeriePublique('fr')])
  return (
    <>
      <header className="tete"><h1>{t('projets.titre')}</h1><p>{t('projets.texte')}</p></header>
      <section className="bloc">
        {!liste.length && <p>{t('projets.vide')}</p>}
        <div className="phares">
          {liste.map((p) => {
            const c = photos.find((x) => x.id === p.couverture)
            return <Link key={p.id} href={`/projets/${p.slug}`} className="phare">{c && <Img p={c} decor priorite sizes="(max-width: 900px) 100vw, 65vw" />}<div><h2>{p.titre}</h2><p>{p.client}<br />{dateLongue(p.date, 'fr')}</p><p>{p.phrase}</p><span className="souligne">{t('accueil.lire')}</span></div></Link>
          })}
        </div>
      </section>
    </>
  )
}

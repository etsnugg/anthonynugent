import { getTranslations } from 'next-intl/server'
import { ChoixPieces } from '@/components/formules/ChoixPieces'
import { FairePart } from '@/components/formules/FairePart'
import { PassageMariage } from '@/components/formules/PassageMariage'
import { formules } from '@/lib/donnees'
import { cormorant } from '@/lib/police'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'formules' })
  return meta(locale, '/formules', t('titre'), t('description'))
}
export default async function Formules({ params }: P) {
  const { locale } = await params
  const [t, liste] = await Promise.all([getTranslations('formules'), formules(locale)])
  const euros = (n: number) => (locale === 'en' ? `€${n.toLocaleString('en-GB')}` : `${n.toLocaleString('fr-FR')} €`)
  const seances = liste.filter((f) => !f.mariage), mariages = liste.filter((f) => f.mariage)
  return (
    <>
      <header className="tete"><h1>{t('titre')}</h1><p>{t('texte')}</p></header>
      {seances.length > 0 && (
        <section className="seances">
          <h2>{t('seances')}</h2><p>{t('seancesTexte')}</p>
          <ChoixPieces liste={seances.map((f) => ({ cle: f.cle, nom: f.nom, pourQui: f.pourQui, prix: euros(f.prix), unite: f.mois ? t('mois') : t('seance'), contenu: f.contenu.map((c) => c.texte) }))} />
        </section>
      )}
      {seances.length > 0 && mariages.length > 0 && <PassageMariage className={cormorant.variable} />}
      {mariages.length > 0 && (
        <section className={`encre ${cormorant.variable}`} id="mariage" tabIndex={-1}>
          <FairePart liste={mariages.map((f) => ({ cle: f.cle, nom: f.nom, accroche: f.pourQui, prix: euros(f.prix), recommande: f.recommandee, contenu: f.contenu }))} />
        </section>
      )}
      <p className="options"><strong>{t('options')}</strong> {t('optionsTexte')}</p>
    </>
  )
}

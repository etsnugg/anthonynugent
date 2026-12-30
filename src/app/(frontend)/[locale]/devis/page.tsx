import { getTranslations } from 'next-intl/server'
import { FormulaireDevis } from '@/components/FormulaireDevis'
import { formules, galeriePublique, reglages } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { nomUnivers, UNIVERS } from '@/lib/univers'

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ univers?: string; formule?: string }> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'devis' })
  return meta(locale, '/devis', t('titre'), t('description'))
}
export default async function Devis({ params, searchParams }: P) {
  const { locale } = await params
  const [q, { vitrines, photos }, f, r] = await Promise.all([searchParams, galeriePublique(locale), formules(locale), reglages()])
  return (
    <div className="page-devis">
      <FormulaireDevis
        univers={UNIVERS.map((u) => ({ cle: u.cle, nom: nomUnivers(u.cle, locale), photo: vitrines[u.cle]?.[0] }))}
        formules={f.map((x) => ({ cle: x.cle, nom: x.mariage ? `${locale === 'en' ? 'Wedding' : 'Mariage'}, ${x.nom}` : x.nom }))} publiques={photos.map((p) => p.id)}
        depart={{ univers: UNIVERS.some((u) => u.cle === q.univers) ? q.univers : undefined, formule: f.some((x) => x.cle === q.formule) ? q.formule : undefined }}
        delai={(locale === 'en' ? r.delaiReponseEn : r.delaiReponse) || (locale === 'en' ? '48 hours' : '48 heures')} telephone={r.telephone} whatsapp={r.whatsapp}
      />
    </div>
  )
}

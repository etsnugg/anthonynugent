/* eslint-disable @next/next/no-img-element */
import { getTranslations } from 'next-intl/server'
import { Instagram, WhatsApp } from '@/components/biographie/Marques'
import { TelephoneInstagram } from '@/components/biographie/TelephoneInstagram'
import { Img } from '@/components/Img'
import { Link } from '@/i18n/navigation'
import { galeriePublique, reglages } from '@/lib/donnees'
import { meta } from '@/lib/seo'
import { lienWhatsapp } from '@/lib/whatsapp'

type P = { params: Promise<{ locale: string }> }
// Dates relevées sur les fichiers photo.
const REPERES = [
  { univers: 'mariage-portrait', rang: 0, fr: ['Mai 2025', 'Un mariage indien, de la cérémonie religieuse à la fête'], en: ['May 2025', 'An Indian wedding, from the religious ceremony to the party'] },
  { univers: 'concerts-festivals', rang: 6, fr: ['Octobre 2025', 'Les Florilèges, au pied de la scène'], en: ['October 2025', 'The Florilèges festival, at the foot of the stage'] },
  { univers: 'hotellerie-tourisme', rang: 0, fr: ['Avril 2026', 'Un séjour complet en images, de la chambre à l’hélicoptère'], en: ['April 2026', 'A full stay in pictures, from the room to the helicopter'] },
  { univers: 'culinaire', rang: 0, fr: ['Août 2026', 'La carte du Pozéidon, plat après plat'], en: ['August 2026', 'The Pozéidon menu, dish after dish'] },
  { univers: 'crd', rang: 1, fr: ['Décembre 2026', 'Les Tables éphémères du chef Romain Durand'], en: ['December 2026', 'Pop-up tables with chef Romain Durand'] },
] as const

export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'bio' })
  return meta(locale, '/biographie', t('titre'), t('description'))
}
export default async function Biographie({ params }: P) {
  const { locale } = await params
  const [t, { vitrines, photos }, r] = await Promise.all([getTranslations(), galeriePublique(locale), reglages()])
  const crd = photos.filter((p) => p.albumSlug === 'tables-ephemeres')
  const whatsapp = r.whatsapp ? lienWhatsapp(r.whatsapp, t('bio.whatsappMessage')) : undefined
  return (
    <>
      <section className="bio">
        <div className="bio-mots">
          <div className="bio-tete"><h1>{t('bio.titre')}</h1><p className="metier">{t('bio.accroche')}</p><img className="bio-moi" src="/anthony-detoure-2.webp" alt={t('bio.portrait')} width={1241} height={2025} /></div>
          <p>{t('bio.p1')}</p><p>{t('bio.p2')}</p><p>{t('bio.p3')}</p>
          <div className="deux-boutons"><Link href="/devis" className="bouton">{t('nav.devis')}</Link>{r.instagram && <a className="bouton instagram" href={`https://www.instagram.com/${r.instagram}/`} target="_blank" rel="noopener"><Instagram />{t('bio.instagram', { compte: r.instagram })}</a>}
            {whatsapp && <a className="bouton whatsapp" href={whatsapp} target="_blank" rel="noopener"><WhatsApp />{t('bio.whatsapp')}</a>}</div>
        </div>
        {r.instagram && <TelephoneInstagram compte={r.instagram} whatsapp={whatsapp} />}
      </section>
      <section className="bloc encre">
        <h2 className="titre-section">{t('bio.reperes')}</h2>
        <ol className="reperes">
          {REPERES.map((x) => {
            const p = x.univers === 'crd' ? crd[x.rang] : vitrines[x.univers]?.[x.rang]
            const [quand, quoi] = locale === 'en' ? x.en : x.fr
            return p && <li key={quand}><Img p={p} sizes="(max-width: 800px) 70vw, 20vw" /><h3>{quand}</h3><p>{quoi}</p></li>
          })}
        </ol>
      </section>
    </>
  )
}

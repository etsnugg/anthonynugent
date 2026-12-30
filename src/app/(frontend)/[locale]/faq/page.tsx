import { getTranslations } from 'next-intl/server'
import { FaqConversation } from '@/components/FaqConversation'
import { Link } from '@/i18n/navigation'
import { questions } from '@/lib/donnees'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: P) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'faq' })
  return meta(locale, '/faq', t('titre'), t('description'))
}
export default async function PageFaq({ params }: P) {
  const { locale } = await params
  const [t, liste] = await Promise.all([getTranslations(), questions(locale)])
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: liste.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.r } })) }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <header className="tete"><h1>{t('faq.titre')}</h1></header>
      <FaqConversation liste={liste} aide={t('faq.aide')} />
      <section className="appel"><div><h2>{t('faq.autre')}</h2></div><Link href="/devis" className="bouton or">{t('nav.devis')}</Link></section>
    </>
  )
}

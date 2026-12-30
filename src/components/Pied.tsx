/* eslint-disable @next/next/no-img-element */
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { reglages } from '@/lib/donnees'

export async function Pied() {
  const [t, r] = await Promise.all([getTranslations(), reglages()])
  return (
    <footer className="pied">
      <img src="/logo/complet-3d-or.webp" alt="Etsnugg" width={170} height={106} loading="lazy" />
      <div className="pied-liens">
        <p>{t('pied.lieu')}</p>
        {r.telephone && <a href={`tel:${r.telephone.replace(/\s/g, '')}`}>{r.telephone}</a>}
        {r.whatsapp && <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, '')}`}>WhatsApp</a>}
        {r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}
        {r.instagram && <a href={`https://www.instagram.com/${r.instagram}/`}>Instagram @{r.instagram}</a>}
      </div>
      <div className="pied-liens">
        <Link href="/devis">{t('nav.devis')}</Link>
        <Link href="/mentions-legales">{t('pied.legal')}</Link>
        <Link href="/confidentialite">{t('pied.confidentialite')}</Link>
      </div>
      <p className="pied-droits">© {new Date().getFullYear()} Anthony Nugent – Etsnugg Corp</p>
      <svg className="arc" viewBox="0 0 200 200" aria-hidden="true"><circle cx="200" cy="200" r="150" fill="none" stroke="var(--color-or)" strokeWidth="26" /></svg>
    </footer>
  )
}

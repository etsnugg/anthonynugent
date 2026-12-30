'use client'
/* eslint-disable @next/next/no-img-element */
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Link, usePathname } from '@/i18n/navigation'
import { useCoeurs } from './coeurs'

const FR_SEUL = [/^\/projets/, /^\/prestations\/(culinaire|corporate|events|concerts-festivals|sport-bien-etre)/]

export function Entete() {
  const t = useTranslations('nav')
  const langue = useLocale()
  const chemin = usePathname()
  const coeurs = useCoeurs()
  const [ouvert, setOuvert] = useState(false)
  const [suggerer, setSuggerer] = useState(false)
  const autre = langue === 'fr' ? 'en' : 'fr'
  const cible = autre === 'en' && FR_SEUL.some((r) => r.test(chemin)) ? (chemin.startsWith('/projets') ? '/' : '/prestations') : chemin
  const liens = ['accueil', 'biographie', 'prestations', 'galerie', 'projets', 'formules', 'faq'].filter((l) => langue === 'fr' || l !== 'projets')
  const actif = (l: string) => (l === 'accueil' ? chemin === '/' : chemin.startsWith(`/${l}`))

  useEffect(() => setOuvert(false), [chemin])
  useEffect(() => {
    try {
      const nav = navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
      setSuggerer(nav !== langue && !localStorage.getItem('etsnugg-langue'))
    } catch { /* stockage indisponible */ }
  }, [langue])
  useEffect(() => {
    document.body.style.overflow = ouvert ? 'hidden' : ''
    const h = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
    window.addEventListener('keydown', h)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', h) }
  }, [ouvert])
  const memoriser = () => { try { localStorage.setItem('etsnugg-langue', '1') } catch { /* rien */ } setSuggerer(false) }

  return (
    <header className="entete">
      <a href="#contenu" className="aller">{t('aller')}</a>
      <div className="entete-barre">
        <Link href="/" className="entete-logo" aria-label={`Etsnugg Corp, ${t('accueil')}`}><img src="/logo/gg-3d-metal.webp" alt="" width={72} height={36} /></Link>
        <nav id="menu" className={ouvert ? 'ouvert' : ''} aria-label={t('menu')}>
          {liens.map((l) => <Link key={l} href={l === 'accueil' ? '/' : `/${l}`} aria-current={actif(l) ? 'page' : undefined}>{t(l)}</Link>)}
          <Link href={cible} locale={autre} className="langue" lang={autre} onClick={memoriser}>{t('langue')}</Link>
        </nav>
        <div className="entete-droite">
          {coeurs.length > 0 && <Link href="/devis" className="compteur" aria-label={t('coeurs', { n: coeurs.length })}><span aria-hidden="true">♥</span> {coeurs.length}</Link>}
          <Link href={cible} locale={autre} className="langue-courte" lang={autre} aria-label={t('langue')} onClick={memoriser}>{autre.toUpperCase()}</Link>
          <Link href="/devis" className="bouton"><span className="long">{t('devis')}</span><span className="court">{t('devisCourt')}</span></Link>
          <button type="button" className="burger" aria-expanded={ouvert} aria-controls="menu" onClick={() => setOuvert(!ouvert)}>{ouvert ? t('fermer') : t('menu')}</button>
        </div>
      </div>
      {suggerer && (
        <div className="suggestion" lang={autre}>
          {t('suggestion')} <Link href={cible} locale={autre} onClick={memoriser}>{t('suggestionOui')}</Link>
          <button type="button" onClick={memoriser} lang={langue}>{t('suggestionNon')}</button>
        </div>
      )}
    </header>
  )
}

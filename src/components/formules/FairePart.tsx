'use client'
/* eslint-disable @next/next/no-img-element */
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { auClavier, mouvementReduit } from '../choix'
import type { Calque, Impression } from './calque3d'

export type Forfait = { cle: string; nom: string; accroche: string; prix: string; recommande: boolean; contenu: { texte: string; detail: string }[] }

// Faire-part sous calque, d'après 21st.dev/@cathedral/components/premium-embossed-wedding-invitation-with-vellum-reveal.
export function FairePart({ liste }: { liste: Forfait[] }) {
  const t = useTranslations('formules')
  const [actif, setActif] = useState(() => Math.max(0, liste.findIndex((f) => f.recommande)))
  const [couvert, setCouvert] = useState(true)
  const [en3d, setEn3d] = useState(false)
  const zone = useRef<HTMLDivElement>(null)
  const carte = useRef<HTMLDivElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const calque = useRef<Calque | null>(null)
  const x0 = useRef<number | null>(null)
  const f = liste[actif]

  const impression = (p: Forfait): Impression => {
    const s = getComputedStyle(carte.current!)
    return { surtitre: t('forfait'), nom: p.nom, prix: `${p.prix} ${t('ttc')}`, mention: p.recommande ? t('recommande') : undefined, invite: t('ouvrir'), police: s.getPropertyValue('--police-fairepart') || 'serif', texte: s.fontFamily }
  }
  const depart = useRef(impression)
  const courant = useRef(f)
  useEffect(() => { depart.current = impression; courant.current = f })

  // Le calque 3D se prépare quand la section approche de l'écran.
  useEffect(() => {
    if (mouvementReduit()) return
    let fini = false
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      try {
        const i = depart.current(courant.current)
        const police = i.police.split(',')[0] // sans la police de secours, qui peut manquer sur l'appareil
        const [{ creerCalque }] = await Promise.all([import('./calque3d'), document.fonts.load(`italic 500 60px ${police}`).catch(() => [])])
        if (fini || !toile.current || !carte.current) return
        calque.current = creerCalque(toile.current, carte.current, depart.current(courant.current))
        setEn3d(true)
      } catch (err) { console.warn('Calque 3D indisponible, fondu simple.', err) }
    }, { rootMargin: '500px' })
    io.observe(zone.current!)
    return () => { fini = true; io.disconnect(); calque.current?.detruire(); calque.current = null }
  }, [])

  const soulever = () => { if (!couvert) return; setCouvert(false); calque.current?.soulever() }
  const reposer = () => { setCouvert(true); calque.current?.poser(impression(f)); requestAnimationFrame(() => carte.current?.querySelector<HTMLElement>('.calque')?.focus({ preventScroll: true })) }
  const choisir = (i: number) => {
    if (i === actif) return soulever()
    setActif(i)
    setCouvert(false)
    // La nouvelle carte est en place avant que son calque se retire.
    requestAnimationFrame(() => {
      calque.current?.soulever(impression(liste[i]))
      const haut = carte.current?.getBoundingClientRect().top ?? 0
      if (haut > innerHeight * 0.6) carte.current?.scrollIntoView({ behavior: mouvementReduit() ? 'auto' : 'smooth', block: 'start' })
    })
  }

  return (
    <div className="noces" ref={zone}>
      <div className="noces-fond"><img className="noces-photo" src="/formules/mariage.webp" srcSet="/formules/mariage-1100.webp 1100w, /formules/mariage.webp 2576w" sizes="(max-width: 900px) 130vw, 80vw" width={2576} height={1602} alt="" loading="lazy" decoding="async" /></div>
      <div className="noces-choix">
        <h2>{t('mariage')}</h2>
        <p>{t('mariageTexte')}</p>
        <div role="tablist" aria-orientation="vertical" aria-label={t('choisirForfait')} onKeyDown={(e) => auClavier(e, actif, liste.length, choisir)}>
          {liste.map((x, i) => (
            <button key={x.cle} type="button" role="tab" id={`o-${x.cle}`} aria-selected={i === actif} aria-controls={`f-${x.cle}`} tabIndex={i === actif ? 0 : -1} onClick={() => choisir(i)}>
              <span>{x.nom}</span>{x.recommande && <mark>{t('recommande')}</mark>}<strong>{x.prix}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className="noces-carte">
        <div className="invitation" ref={carte}>
          {liste.map((x, i) => (
            <article key={x.cle} role="tabpanel" id={`f-${x.cle}`} aria-labelledby={`o-${x.cle}`} hidden={i !== actif} inert={couvert}>
              <p className="invitation-sur">{t('forfait')}</p>
              <h3>{x.nom}</h3>
              <p className="invitation-accroche">{x.accroche}</p>
              {x.recommande && <p className="invitation-reco"><mark>{t('recommande')}</mark></p>}
              <ul>{x.contenu.map((c) => <li key={c.texte}><strong>{c.texte}</strong>{c.detail && <span>{c.detail}</span>}</li>)}</ul>
              <p className="invitation-prix"><strong>{x.prix}</strong> {t('ttc')}</p>
              <Link href={`/devis?univers=mariage-portrait&formule=${x.cle}`} className="bouton">{t('demander')}<span className="sr"> : {x.nom}</span></Link>
              <p className="invitation-fin">{t('signature')}</p>
            </article>
          ))}
          <button type="button" className={`calque${en3d ? ' en3d' : ''}${couvert ? '' : ' leve'}`} disabled={!couvert} aria-label={`${t('ouvrir')} : ${f.nom}`}
            onClick={soulever} onPointerEnter={(e) => { if (e.pointerType === 'mouse') calque.current?.survoler(true) }} onPointerLeave={() => calque.current?.survoler(false)}
            onPointerDown={(e) => { x0.current = e.clientX }} onPointerMove={(e) => { if (x0.current !== null && e.buttons && x0.current - e.clientX > 28) { x0.current = null; soulever() } }}>
            <span>{t('forfait')}</span><em>{f.nom}</em><i /><b>{f.prix} {t('ttc')}</b>{f.recommande && <small>{t('recommande')}</small>}<u>{t('ouvrir')}</u>
          </button>
        </div>
        <canvas ref={toile} aria-hidden="true" style={{ visibility: 'hidden' }} />
        <button type="button" className="souligne reposer" onClick={reposer} disabled={couvert}>{t('reposer')}</button>
      </div>
    </div>
  )
}

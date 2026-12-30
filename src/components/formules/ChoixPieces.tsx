'use client'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '@/i18n/navigation'
import { auClavier, mouvementReduit } from '../choix'
import type { Pieces } from './pieces3d'

export type FormulePiece = { cle: string; nom: string; pourQui: string; prix: string; unite: string; contenu: string[] }
const LUEURS = ['#d9804d', '#a9b4cc', '#e5b02f']

// Sélecteur à pièces 3D, d'après 21st.dev/@emiralbayrak038/components/coin-plan-picker.
export function ChoixPieces({ liste }: { liste: FormulePiece[] }) {
  const t = useTranslations('formules')
  const [actif, setActif] = useState(Math.min(1, liste.length - 1))
  const [plat, setPlat] = useState(false)
  const toile = useRef<HTMLCanvasElement>(null)
  const pieces = useRef<Pieces | null>(null)
  const voulu = useRef(actif)
  const geste = useRef<number | null>(null)

  useEffect(() => {
    let fini = false
    import('./pieces3d').then(({ creerPieces }) => { if (!fini && toile.current) pieces.current = creerPieces(toile.current, voulu.current, mouvementReduit()) }).catch(() => setPlat(true))
    return () => { fini = true; pieces.current?.detruire(); pieces.current = null }
  }, [])

  const n = liste.length
  const choisir = (i: number, sens = i > actif ? 1 : -1) => { const j = (i + n) % n; voulu.current = j; setActif(j); pieces.current?.choisir(j, sens) }
  const relacher = (x: number, zone: DOMRect) => {
    if (geste.current === null) return
    const d = x - geste.current
    geste.current = null
    if (Math.abs(d) > 36) return choisir(actif - Math.sign(d), -Math.sign(d))
    if (Math.abs(d) > 8) return
    const ou = (x - zone.left) / zone.width
    if (ou < 0.27) choisir(actif - 1, -1)
    else if (ou > 0.73) choisir(actif + 1, 1)
    else pieces.current?.tourner()
  }
  const f = liste[actif]

  return (
    <div className="pieces" style={{ '--lueur': LUEURS[actif % 3] } as CSSProperties}>
      <div className={`pieces-scene${plat ? ' plate' : ''}`} aria-hidden="true"
        onPointerDown={(e) => { geste.current = e.clientX }} onPointerCancel={() => { geste.current = null }}
        onPointerUp={(e) => relacher(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); pieces.current?.pointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1) }}
        onPointerLeave={() => pieces.current?.pointer(0, 0)}>
        <span className="halo" />
        {plat ? <span className={`piece-plate metal-${actif % 3}`} /> : <canvas ref={toile} />}
      </div>
      <div className="pieces-texte">
        <div className="onglets" role="tablist" aria-label={t('choisir')} onKeyDown={(e) => auClavier(e, actif, n, (i) => choisir(i))}>
          {liste.map((x, i) => (
            <button key={x.cle} type="button" role="tab" id={`o-${x.cle}`} aria-selected={i === actif} aria-controls={`f-${x.cle}`} tabIndex={i === actif ? 0 : -1} onClick={() => choisir(i)}>
              <i className={`metal-${i % 3}`} aria-hidden="true" />{x.nom}
            </button>
          ))}
        </div>
        {liste.map((x, i) => (
          <div key={x.cle} role="tabpanel" id={`f-${x.cle}`} aria-labelledby={`o-${x.cle}`} className="pieces-panneau" hidden={i !== actif}>
            <h3>{x.nom}</h3>
            <p>{x.pourQui}</p>
            <p className="prix"><span>{t('aPartir')}</span><span><strong>{x.prix}</strong> {x.unite}</span></p>
            <ul>{x.contenu.map((c, k) => <li key={c} style={{ animationDelay: `${k * 70}ms` }}>{c}</li>)}</ul>
          </div>
        ))}
        <Link href={`/devis?formule=${f.cle}`} className="bouton">{t('demander')}<span className="sr"> : {f.nom}</span></Link>
      </div>
    </div>
  )
}

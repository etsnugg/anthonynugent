'use client'
import justifiedLayout from 'justified-layout'
import { useTranslations } from 'next-intl'
import type PhotoSwipe from 'photoswipe'
import 'photoswipe/style.css'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PhotoVue } from '@/lib/types'
import { basculerCoeur, lireCoeurs, useCoeurs } from './coeurs'
import { Img, url } from './Img'

const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect
const FLECHE = '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 32 32" width="32" height="32"><path d="M16 5v14m-6-5 6 6 6-6M7 26h18" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>'

/** Grille à lignes justifiées. Seules les lignes proches de l'écran sont dans la page. */
export function Grille({ photos, jeton, coeurs = true, telechargement = true }: { photos: PhotoVue[]; jeton?: string; coeurs?: boolean; telechargement?: boolean }) {
  const t = useTranslations('galerie')
  const favoris = useCoeurs()
  const boite = useRef<HTMLDivElement>(null)
  const pswp = useRef<PhotoSwipe | null>(null)
  const [largeur, setLargeur] = useState(0)
  const [fenetre, setFenetre] = useState([0, 2400])

  useLayout(() => {
    const el = boite.current
    if (!el) return
    const o = new ResizeObserver(() => setLargeur(Math.floor(el.clientWidth)))
    o.observe(el)
    setLargeur(Math.floor(el.clientWidth))
    return () => o.disconnect()
  }, [])

  const plan = useMemo(() => {
    if (!largeur) return null
    const mobile = largeur < 640
    return justifiedLayout(photos.map((p) => p.l / p.h), {
      containerWidth: largeur, containerPadding: 0, boxSpacing: mobile ? 6 : 10, targetRowHeight: mobile ? 250 : Math.min(440, Math.max(320, largeur / 3.4)), targetRowHeightTolerance: 0.3,
    })
  }, [photos, largeur])

  useEffect(() => {
    if (!plan) return
    let demande = 0
    const calculer = () => {
      demande = 0
      const haut = boite.current?.getBoundingClientRect().top ?? 0
      const de = Math.floor((-haut - innerHeight * 1.5) / 400) * 400, a = Math.ceil((-haut + innerHeight * 2.5) / 400) * 400
      setFenetre((f) => (f[0] === de && f[1] === a ? f : [de, a]))
    }
    const suivre = () => { demande ||= requestAnimationFrame(calculer) }
    calculer()
    addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre)
    return () => { cancelAnimationFrame(demande); removeEventListener('scroll', suivre); removeEventListener('resize', suivre) }
  }, [plan])

  useEffect(() => () => pswp.current?.destroy(), [])

  const ouvrir = useCallback(async (index: number) => {
    const { default: PhotoSwipe } = await import('photoswipe')
    const v = new PhotoSwipe({
      dataSource: photos.map((p) => {
        const k = Math.min(1, 2048 / Math.max(p.l, p.h))
        return { src: url(p.id, 2048, jeton), msrc: url(p.id, 640, jeton), width: Math.round(p.l * k), height: Math.round(p.h * k), alt: p.alt }
      }),
      index, bgOpacity: 1, showHideAnimationType: 'fade', maxZoomLevel: 3,
      closeTitle: t('fermer'), zoomTitle: t('zoom'), arrowPrevTitle: t('precedente'), arrowNextTitle: t('suivante'),
      paddingFn: (vue) => (vue.x < 700 ? { top: 56, bottom: 84, left: 0, right: 0 } : { top: 56, bottom: 84, left: 70, right: 70 }),
      ...(matchMedia('(prefers-reduced-motion: reduce)').matches ? { showAnimationDuration: 0, hideAnimationDuration: 0 } : {}),
    })
    v.on('uiRegister', () => {
      if (coeurs) v.ui!.registerElement({
        name: 'coeur', order: 8, isButton: true, tagName: 'button', html: '♥',
        onInit: (el) => {
          const maj = () => {
            const mis = lireCoeurs().includes(photos[v.currIndex].id)
            el.classList.toggle('mis', mis); el.setAttribute('aria-pressed', String(mis)); el.title = mis ? t('decoeur') : t('coeur'); el.setAttribute('aria-label', el.title)
          }
          v.on('change', maj); addEventListener('coeurs', maj); v.on('destroy', () => removeEventListener('coeurs', maj))
        },
        onClick: () => basculerCoeur(photos[v.currIndex].id),
      })
      v.ui!.registerElement({
        name: 'telecharger', order: 9, isButton: true, tagName: 'a', html: FLECHE,
        onInit: (el) => {
          const a = el as HTMLAnchorElement
          a.title = t('telecharger'); a.setAttribute('aria-label', a.title); a.setAttribute('download', '')
          v.on('change', () => { const p = photos[v.currIndex]; a.href = url(p.id, 'original', jeton); a.style.display = p.telechargeable && telechargement ? '' : 'none' })
        },
      })
      v.ui!.registerElement({
        name: 'texte', order: 20, isButton: false, appendTo: 'root',
        onInit: (el) => v.on('change', () => {
          const p = photos[v.currIndex]
          el.replaceChildren()
          const s = document.createElement('span'); s.textContent = [p.alt, p.lieu].filter(Boolean).join(', '); el.append(s)
          if (p.prise) {
            const d = document.createElement('details'), r = document.createElement('summary'), i = document.createElement('span')
            r.textContent = t('infos'); i.textContent = p.prise; d.append(r, i); el.append(d)
          }
        }),
      })
    })
    v.on('destroy', () => { pswp.current = null })
    pswp.current = v
    v.init()
  }, [photos, jeton, coeurs, telechargement, t])

  const vignette = (p: PhotoVue, i: number, pos?: { top: number; left: number; width: number; height: number }) => {
    const mis = favoris.includes(p.id)
    return (
      <figure key={p.id} style={pos ? { position: 'absolute', top: pos.top, left: pos.left, width: pos.width, height: pos.height } : { flexGrow: p.l / p.h, flexBasis: (p.l / p.h) * 300 }}>
        <button type="button" className="vue" onClick={() => ouvrir(i)} aria-label={`${t('ouvrir')} : ${p.alt}`}>
          <Img p={p} jeton={jeton} sizes={pos ? `${Math.ceil(pos.width)}px` : '400px'} />
        </button>
        <div className="vignette-actions">
          {coeurs && <button type="button" className={mis ? 'mis' : ''} aria-pressed={mis} aria-label={`${mis ? t('decoeur') : t('coeur')} : ${p.alt}`} title={mis ? t('decoeur') : t('coeur')} onClick={() => basculerCoeur(p.id)}>♥</button>}
          {telechargement && p.telechargeable && (
            <a href={url(p.id, 'original', jeton)} download aria-label={`${t('telecharger')} : ${p.alt}`} title={t('telecharger')}>
              <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path d="M16 4v16m-6-6 6 6 6-6M6 27h20" fill="none" stroke="currentColor" strokeWidth="3" /></svg>
            </a>
          )}
        </div>
      </figure>
    )
  }

  return (
    <div ref={boite} className={`grille${plan ? '' : ' avant'}`} style={plan ? { height: plan.containerHeight } : undefined}>
      {plan
        ? photos.map((p, i) => { const b = plan.boxes[i]; return b && b.top + b.height > fenetre[0] && b.top < fenetre[1] ? vignette(p, i, b) : null })
        : photos.slice(0, 40).map((p, i) => vignette(p, i))}
    </div>
  )
}

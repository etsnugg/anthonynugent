'use client'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useTranslations } from 'next-intl'
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { CONTOUR, SITES, placer } from '@/lib/carte'
import type { PhotoVue } from '@/lib/types'
import { Img } from '../Img'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/* ---------- Culinaire : les morceaux de la vraie photo rejoignent leur place dans l'assiette ---------- */
const MORCEAUX = [
  // centre x %, centre y %, rayon %, départ x %, départ y %, rotation
  [71, 19.5, 13, 32, -8, 40], [30, 58, 18, -44, 12, -30], [48, 27, 12, -30, -20, -60],
  [22, 82.5, 15, -30, 14, 35], [85, 37, 15, 34, 4, 25], [75, 67, 10, 40, 18, -80], [46, 48, 13, 6, 34, 50], [16, 42, 11, -46, -14, 70],
]
export function SceneCulinaire({ photos }: { photos: PhotoVue[] }) {
  const t = useTranslations('scene')
  const zone = useRef<HTMLElement>(null)
  const [etape, setEtape] = useState(2)
  const p = photos.find((x) => x.repere === 'plat')
  useGSAP(() => {
    if (!p) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      setEtape(0)
      const m = gsap.utils.toArray<HTMLElement>('.morceau', zone.current)
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: zone.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (s) => setEtape(s.progress < 0.34 ? 0 : s.progress < 0.72 ? 1 : 2) } })
      tl.set({}, {}, 1)
      gsap.set('.entiere', { clipPath: 'circle(0% at 50% 50%)' })
      m.forEach((el, i) => {
        const [, , , dx, dy, rot] = MORCEAUX[i]
        tl.fromTo(el, { xPercent: dx, yPercent: dy, rotation: rot, scale: 1.25 }, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.34, ease: 'power2.inOut' }, 0.14 + i * 0.015)
      })
      tl.to('.entiere', { clipPath: 'circle(75% at 50% 50%)', duration: 0.22, ease: 'power1.in' }, 0.64)
    })
  }, { scope: zone })
  if (!p) return null
  return (
    <section ref={zone} className="scene haute" aria-label={t('culinaire.2')}>
      <div className="fixe culinaire">
        <ol className="etapes">
          {[0, 1, 2].map((i) => <li key={i} className={etape === i ? 'active' : ''}><h2>{t(`culinaire.${i}`)}</h2><p>{t(`culinaireTexte.${i}`)}</p></li>)}
        </ol>
        <div className="assiette" style={{ aspectRatio: `${p.l}/${p.h}` }}>
          {MORCEAUX.map(([x, y, r], i) => (
            <div key={i} className="morceau" style={{ clipPath: `circle(${r}% at ${x}% ${y}%)`, transformOrigin: `${x}% ${y}%` }}><Img p={p} decor sizes="50vh" /></div>
          ))}
          <div className="entiere"><Img p={p} sizes="50vh" /></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Hôtellerie et tourisme : carte, visite, jour / nuit ---------- */
export function SceneTourisme({ photos }: { photos: PhotoVue[] }) {
  const t = useTranslations('scene')
  const lieux = new Map<string, { nom: string; x: number; y: number; photos: PhotoVue[]; visite?: boolean }>()
  for (const p of photos) {
    if (!p.repere && !p.site) continue
    const visite = p.repere === 'piece'
    const s = p.site ? SITES[p.site] : undefined
    const cle = `${p.site || ''}${visite ? 'hotel' : 'activites'}`
    // Sans lieu choisi dans l'admin, le point est générique : aucun nom de commune n'est affiché.
    const pos = s ? placer(s.lon, s.lat) : visite ? { x: 175, y: 330 } : { x: 520, y: 360 }
    if (s && visite) pos.y -= 34
    if (!lieux.has(cle)) lieux.set(cle, { nom: visite ? (s ? `${t('hotel')}, ${s.nom}` : t('hotel')) : s?.nom || t('activites'), ...pos, photos: [], visite })
    lieux.get(cle)!.photos.push(p)
  }
  const points = [...lieux.values()]
  const [ici, setIci] = useState(0)
  const [n, setN] = useState(0)
  const [nuit, setNuit] = useState(false)
  if (!points.length) return null
  const lieu = points[Math.min(ici, points.length - 1)]
  const p = lieu.photos[Math.min(n, lieu.photos.length - 1)]
  const affichee = nuit && p.nuit ? { ...p, id: p.nuit } : p
  return (
    <section className="scene tourisme" aria-label={t('carte')}>
      <div className="carte">
        <h2>{t('carte')}</h2>
        <svg viewBox="-20 -20 1000 840" role="group" aria-label="La Réunion">
          <path d={CONTOUR} fill="var(--color-creme)" stroke="var(--color-or)" strokeWidth="5" strokeLinejoin="round" />
          {points.map((l, i) => (
            <g key={l.nom} className={`point${i === ici ? ' actif' : ''}`} role="button" tabIndex={0} aria-pressed={i === ici} aria-label={l.nom} transform={`translate(${l.x} ${l.y})`}
              onClick={() => { setIci(i); setN(0) }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIci(i); setN(0) } }}>
              <circle r="70" fill="transparent" /><circle className="rond" r="22" /><text y="68" textAnchor="middle">{l.nom}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="visite">
        <div className="visite-image"><Img key={affichee.id} p={affichee} sizes="(max-width: 900px) 100vw, 60vw" /></div>
        <div className="visite-barre">
          {lieu.photos.map((x, i) => <button key={x.id} type="button" aria-pressed={x === p} onClick={() => setN(i)}>{x.legende || i + 1}</button>)}
          {p.nuit && <button type="button" className="bascule" onClick={() => setNuit(!nuit)}>{nuit ? t('jour') : t('nuit')}</button>}
        </div>
      </div>
    </section>
  )
}

/* ---------- Corporate : mur de portraits ---------- */
export function SceneCorporate({ photos }: { photos: PhotoVue[] }) {
  const t = useTranslations('scene')
  const [actif, setActif] = useState<number | null>(null)
  const p = photos.filter((x) => x.format !== 'paysage').slice(0, 8)
  return (
    <section className="scene corporate">
      <h2 className="titre-section">{t('corporate')}</h2>
      <div className={`mur${actif !== null ? ' choisi' : ''}`} onPointerLeave={(e) => e.pointerType === 'mouse' && setActif(null)}>
        {p.map((x) => (
          <button key={x.id} type="button" className={actif === x.id ? 'actif' : ''} aria-pressed={actif === x.id} aria-label={x.alt}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActif(x.id)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActif(x.id)} onClick={() => setActif(x.id)}>
            <Img p={x} decor sizes="(max-width: 700px) 50vw, 30vw" /><span>{x.legende}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

/* ---------- Events : frise de la soirée ---------- */
export function SceneEvents({ photos }: { photos: PhotoVue[] }) {
  const t = useTranslations('scene')
  const piste = useRef<HTMLOListElement>(null)
  const [i, setI] = useState(0)
  const p = photos.filter((x) => x.heure)
  if (!p.length) return null
  const aller = (n: number) => {
    const el = piste.current?.children[n] as HTMLElement | undefined
    if (el && piste.current) piste.current.scrollTo({ left: el.offsetLeft - (piste.current.clientWidth - el.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const suivre = () => {
    const el = piste.current!
    const c = el.scrollLeft + el.clientWidth / 2
    let mieux = 0, d = Infinity
    ;[...el.children].forEach((x, n) => { const h = x as HTMLElement, e = Math.abs(h.offsetLeft + h.offsetWidth / 2 - c); if (e < d) { d = e; mieux = n } })
    setI(mieux)
  }
  return (
    <section className="scene soiree">
      <h2 className="titre-section">{t('events')}</h2>
      <div className="heures" role="group" aria-label={t('events')}>
        {p.map((x, n) => <button key={x.id} type="button" aria-pressed={n === i} className={n <= i ? 'passee' : ''} onClick={() => aller(n)}>{x.heure}</button>)}
      </div>
      <ol ref={piste} onScroll={suivre} tabIndex={0} aria-label={t('events')}>
        {p.map((x, n) => <li key={x.id} className={n === i ? 'active' : ''} style={{ aspectRatio: `${x.l}/${x.h}` }}><Img p={x} sizes="(max-width: 700px) 80vw, 70vh" /><p><strong>{x.heure}</strong> {x.legende}</p></li>)}
      </ol>
      <div className="deux-boutons"><button type="button" className="bouton or" disabled={i === 0} onClick={() => aller(i - 1)}>{t('avant')}</button><button type="button" className="bouton or" disabled={i === p.length - 1} onClick={() => aller(i + 1)}>{t('apres')}</button></div>
    </section>
  )
}

/* ---------- Concerts : projecteur dans le noir ---------- */
export function SceneConcerts({ photos, foule }: { photos: PhotoVue[]; foule?: PhotoVue }) {
  const t = useTranslations('scene')
  const zone = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 50, y: 42 })
  const [vue, setVue] = useState<'scene' | 'foule'>('scene')
  const [allume, setAllume] = useState(false)
  const poser = (x: number, y: number) => {
    pos.current = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) }
    zone.current?.style.setProperty('--x', `${pos.current.x}%`); zone.current?.style.setProperty('--y', `${pos.current.y}%`)
  }
  const bouger = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); poser(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100) }
  const touche = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]
    if (d) { e.preventDefault(); poser(pos.current.x + d[0], pos.current.y + d[1]) }
  }
  return (
    <section className="scene concerts">
      <div className="concerts-tete">
        <div><h2>{t('projecteur')}</h2><p>{t('projecteurAide')}</p></div>
        <div className="deux-boutons">
          {foule && (['scene', 'foule'] as const).map((v) => <button key={v} type="button" className="bouton contour" aria-pressed={vue === v} onClick={() => setVue(v)}>{t(v)}</button>)}
          <button type="button" className="bouton or" onClick={() => setAllume(!allume)}>{allume ? t('eteindre') : t('allumer')}</button>
        </div>
      </div>
      <div ref={zone} className={`salle${allume ? ' allumee' : ''}`} role="application" aria-label={t('projecteurAide')} tabIndex={0} onPointerMove={bouger} onPointerDown={bouger} onKeyDown={touche}>
        {vue === 'foule' && foule ? <Img p={foule} sizes="100vw" className="foule" /> : <div className="artistes">{photos.slice(0, 5).map((p) => <Img key={p.id} p={p} sizes="(max-width: 700px) 50vw, 20vw" />)}</div>}
        <div className="noir" aria-hidden="true" />
      </div>
    </section>
  )
}

/* ---------- Mariage : récit en images ---------- */
export function SceneMariage({ photos }: { photos: PhotoVue[] }) {
  const zone = useRef<HTMLElement>(null)
  const p = photos.filter((x) => x.legende)
  useGSAP(() => {
    const vues = gsap.utils.toArray<HTMLElement>('.moment', zone.current)
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: zone.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
      vues.forEach((v, i) => {
        if (i) tl.fromTo(v, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55 }, i - 0.55)
        tl.fromTo(v.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 1 }, Math.max(0, i - 0.55))
      })
    })
  }, { scope: zone })
  return (
    <section ref={zone} className="scene recit" style={{ '--n': p.length } as CSSProperties}>
      <div className="fixe">
        {p.map((x) => <figure key={x.id} className="moment"><figcaption><h2>{x.legende}</h2></figcaption><div style={{ aspectRatio: `${x.l}/${x.h}` }}><Img p={x} sizes="(max-width: 800px) 100vw, 60vh" /></div></figure>)}
      </div>
    </section>
  )
}

/* ---------- Sport : l'image figée part en mouvement ---------- */
export function SceneSport({ photos }: { photos: PhotoVue[] }) {
  const t = useTranslations('scene')
  const { contextSafe } = useGSAP()
  const lancer = contextSafe((el: HTMLElement) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || gsap.isTweening(el.querySelectorAll('.echo'))) return
    const echos = el.querySelectorAll('.echo')
    gsap.timeline()
      .fromTo(echos, { xPercent: (i) => -9 * (i + 1), opacity: (i) => 0.65 - i * 0.12 }, { xPercent: 0, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 })
      .fromTo(el.querySelector('.nette'), { xPercent: 6, scale: 1.16 }, { xPercent: 0, scale: 1.04, duration: 1.2, ease: 'expo.out' }, 0)
  })
  return (
    <section className="scene sport">
      <div className="sport-tete"><h2 className="titre-section">{t('sport')}</h2><p>{t('sportAide')}</p></div>
      <div className="couloirs">
        {photos.slice(0, 4).map((p) => (
          <button key={p.id} type="button" aria-label={p.alt} onPointerEnter={(e) => e.pointerType === 'mouse' && lancer(e.currentTarget)} onClick={(e) => lancer(e.currentTarget)} onFocus={(e) => lancer(e.currentTarget)}>
            <span className="nette"><Img p={p} decor sizes="(max-width: 700px) 50vw, 25vw" /></span>
            {[0, 1, 2, 3].map((i) => <span key={i} className="echo" aria-hidden="true"><Img p={p} decor sizes="(max-width: 700px) 50vw, 25vw" /></span>)}
          </button>
        ))}
      </div>
    </section>
  )
}

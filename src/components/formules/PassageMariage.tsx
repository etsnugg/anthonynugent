'use client'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, type MouseEvent } from 'react'
import { mouvementReduit } from '../choix'

type Petale = { x: number; y: number; vx: number; vy: number; t: number; r: number; tour: number; vtour: number; flip: number; vflip: number; attente: number; teinte: string }
const TEINTES = ['#f3e3bd', '#e9c9a8', '#d9a92f', '#f7eedb']

/** Bandeau épinglé en bas de l'écran pendant les formules, puis posé au-dessus de la section mariage. */
export function PassageMariage({ className }: { className: string }) {
  const t = useTranslations('formules')
  const bande = useRef<HTMLAnchorElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const lancer = useRef<(n: number) => void>(() => {})

  useEffect(() => {
    if (mouvementReduit()) return
    const c = toile.current!, x = c.getContext('2d')!
    let petales: Petale[] = [], image = 0, avant = 0
    const dessiner = (maintenant: number) => {
      const dt = Math.min(0.04, (maintenant - avant) / 1000)
      avant = maintenant
      const l = c.clientWidth, h = c.clientHeight
      x.clearRect(0, 0, l, h)
      petales = petales.filter((p) => p.y < h + 20)
      for (const p of petales) {
        if ((p.attente -= dt) > 0) continue
        p.t += dt; p.flip += p.vflip * dt; p.tour += p.vtour * dt
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.t * 1.9 + p.r) * 34) * dt
        x.save()
        x.globalAlpha = Math.min(1, p.t * 3) * Math.min(1, Math.max(0, (h - p.y) / 160)) * 0.95
        x.translate(p.x, p.y); x.rotate(p.tour); x.scale(p.r, p.r * (0.3 + 0.7 * Math.abs(Math.cos(p.flip))))
        x.fillStyle = p.teinte
        x.beginPath(); x.moveTo(0, 1); x.bezierCurveTo(-1.5, 0.1, -0.9, -1.1, 0, -0.55); x.bezierCurveTo(0.9, -1.1, 1.5, 0.1, 0, 1); x.fill()
        x.restore()
      }
      image = petales.length ? requestAnimationFrame(dessiner) : 0
    }
    lancer.current = (n) => {
      const e = Math.min(devicePixelRatio, 2), l = c.clientWidth, h = c.clientHeight
      if (c.width !== Math.round(l * e)) { c.width = l * e; c.height = h * e }
      x.setTransform(e, 0, 0, e, 0, 0)
      const combien = Math.round(n * Math.min(1, 0.45 + l / 2400))
      const hasard = (a: number, b: number) => a + Math.random() * (b - a)
      for (let i = 0; i < combien; i++) petales.push({ x: hasard(0, l), y: hasard(0, 70), vx: hasard(-14, 14), vy: hasard(75, 150), t: 0, r: hasard(7, 15), tour: hasard(0, 6), vtour: hasard(-1.4, 1.4), flip: hasard(0, 6), vflip: hasard(1.2, 3.4), attente: hasard(0, 2.2), teinte: TEINTES[i % 4] })
      if (!image) { avant = performance.now(); image = requestAnimationFrame(dessiner) }
      bande.current?.querySelector('i')?.getAnimations({ subtree: true }).forEach((a) => { a.cancel(); a.play() })
    }
    // Quelques pétales à l'arrivée, la grande pluie quand la section mariage entre dans l'écran.
    const debut = setTimeout(() => lancer.current(14), 1200)
    let dernier = 0
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && performance.now() - dernier > 6000) { dernier = performance.now(); lancer.current(48) }
    }, { rootMargin: '0px 0px -60px 0px' })
    const cible = document.getElementById('mariage')
    if (cible) io.observe(cible)
    return () => { clearTimeout(debut); io.disconnect(); cancelAnimationFrame(image) }
  }, [])

  const descendre = (e: MouseEvent) => {
    const cible = document.getElementById('mariage')
    if (!cible) return
    e.preventDefault()
    cible.scrollIntoView({ behavior: mouvementReduit() ? 'auto' : 'smooth', block: 'start' })
    cible.focus({ preventScroll: true })
    history.replaceState(history.state, '', '#mariage')
  }
  return (
    <a ref={bande} href="#mariage" className={`passage ${className}`} onClick={descendre}>
      <em>{t('passage')}</em>
      <span>{t('passageLien')}<i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 3v17M5 13l7 7 7-7" /></svg></i></span>
      <canvas ref={toile} aria-hidden="true" />
    </a>
  )
}

import { useEffect, type RefObject } from 'react'
import { mouvementReduit } from '../choix'

// Le corps du téléphone est rendu dans Blender Cycles (lancer de rayons), degré par degré, de -26 à 26.
// L'écran HTML suit exactement la même caméra : perspective de 24 unités, une unité = --s.
const MAX = 26

export function useRotation(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const tel = ref.current!, section = tel.closest('section') ?? tel
    const ecran = tel.querySelector<HTMLElement>('.telephone-ecran')!, secours = tel.querySelector<HTMLElement>('img.telephone-corps')!
    const [corps, reflet] = Array.from(tel.querySelectorAll('canvas'))
    const petit = innerWidth < 1000, pas = petit ? 2 : 1, repos = petit ? -8 : -14, dossier = petit ? '/telephone/p' : '/telephone'
    const vues = new Map<number, HTMLImageElement>(), eclats = new Map<number, HTMLImageElement>()
    const reduit = mouvementReduit()
    let angle = reduit ? repos : MAX, vise = repos, vitesse = 0, image = 0, avant = 0, visible = false, tracee = NaN, lu = false, fini = false

    const proche = (m: Map<number, HTMLImageElement>, a: number) => {
      let mieux: number | null = null
      for (const k of m.keys()) if (mieux === null || Math.abs(k - a) < Math.abs(mieux - a)) mieux = k
      return mieux
    }
    const peindre = (c: HTMLCanvasElement, i: HTMLImageElement) => {
      if (c.width !== i.naturalWidth) { c.width = i.naturalWidth; c.height = i.naturalHeight }
      const x = c.getContext('2d')!
      x.clearRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0)
    }
    const tracer = () => {
      const a = proche(vues, angle)
      if (a === null || a === tracee) return
      peindre(corps, vues.get(a)!)
      const e = proche(eclats, a)
      if (e !== null) peindre(reflet, eclats.get(e)!)
      tel.style.setProperty('--angle', `${a}deg`)
      secours.style.visibility = 'hidden'
      tracee = a
    }
    const boucle = (t: number) => {
      image = 0
      const dt = Math.min(0.04, (t - avant) / 1000 || 0.016)
      avant = t
      vitesse += ((vise - angle) * 38 - vitesse * 10.5) * dt
      angle += vitesse * dt
      tracer()
      if (Math.abs(vise - angle) > 0.05 || Math.abs(vitesse) > 0.05) demander()
      else { angle = vise; vitesse = 0; tracer() }
    }
    const demander = () => { if (!image && visible && vues.size) { avant = performance.now(); image = requestAnimationFrame(boucle) } }
    const viser = (a: number) => { vise = Math.max(-MAX, Math.min(MAX, a)); if (reduit) { angle = vise; tracer() } else demander() }

    const charger = (src: string) => new Promise<HTMLImageElement>((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src })
    const preparer = async () => {
      const angles = Array.from({ length: (2 * MAX) / pas + 1 }, (_, k) => k * pas - MAX)
      const utiles = reduit ? [repos, 0] : angles
      const nom = (a: number) => String(a + MAX).padStart(2, '0')
      await Promise.all(utiles.map(async (a) => { vues.set(a, await charger(`${dossier}/c-${nom(a)}.webp`)) }).concat(utiles.filter((a) => a % 2 === 0).map(async (a) => { eclats.set(a, await charger(`/telephone/r-${nom(a)}.webp`)) })).map((p) => p.catch(() => {})))
      if (fini) return
      if (reduit) tracer(); else demander()
    }
    const pret = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pret.disconnect(); void preparer() } }, { rootMargin: '600px' })
    const vue = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) demander() }, { threshold: 0.15 })
    pret.observe(tel); vue.observe(tel)

    // Le téléphone suit la souris dans la section et se remet de face dès qu'on s'en sert.
    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || lu) return
      const r = section.getBoundingClientRect()
      viser(repos + ((e.clientX - r.left) / r.width - 0.5) * 18)
    }
    const lire = () => { lu = true; viser(0) }
    const lacher = () => { if (tel.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return; lu = false; viser(repos) }
    const dehors = (e: PointerEvent) => { if (e.pointerType !== 'mouse' && lu && !tel.contains(e.target as Node)) lacher() }
    const quitter = (e: PointerEvent) => { if (e.pointerType === 'mouse') lacher() }
    const sortir = () => { if (!lu) viser(repos) }
    section.addEventListener('pointermove', bouger); section.addEventListener('pointerleave', sortir)
    ecran.addEventListener('pointerenter', lire); ecran.addEventListener('pointerleave', quitter)
    ecran.addEventListener('focusin', lire); ecran.addEventListener('focusout', lacher)
    document.addEventListener('pointerdown', dehors)
    return () => {
      fini = true; cancelAnimationFrame(image); pret.disconnect(); vue.disconnect()
      section.removeEventListener('pointermove', bouger); section.removeEventListener('pointerleave', sortir)
      ecran.removeEventListener('pointerenter', lire); ecran.removeEventListener('pointerleave', quitter)
      ecran.removeEventListener('focusin', lire); ecran.removeEventListener('focusout', lacher)
      document.removeEventListener('pointerdown', dehors)
    }
  }, [ref])
}

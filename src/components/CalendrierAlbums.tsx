'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import type { PhotoVue } from '@/lib/types'
import { Img } from './Img'

export type AlbumDate = { id: number; slug: string; titre: string; univers: string; detail: string; nombre: number; jour: string; couverture?: PhotoVue }

const deuxChiffres = (n: number) => String(n).padStart(2, '0')
const moisDe = (jour: string) => jour.slice(0, 7)
const utc = (jour: string) => new Date(`${jour}T00:00:00Z`)
/** Tous les mois de `de` à `a` compris, au format AAAA-MM. */
function listeMois(de: string, a: string) {
  const liste: string[] = []
  for (let [an, m] = de.split('-').map(Number); `${an}-${deuxChiffres(m)}` <= a; m === 12 ? (an++, (m = 1)) : m++) liste.push(`${an}-${deuxChiffres(m)}`)
  return liste
}

/** Calendrier des événements : la case d'une date s'agrandit en fiche avec ses albums. */
export function CalendrierAlbums({ albums: tous, univers, aujourdhui, depart }: { albums: AlbumDate[]; univers?: string; aujourdhui: string; depart?: string }) {
  const t = useTranslations('galerie')
  const langue = useLocale() === 'en' ? 'en-GB' : 'fr-FR'
  const albums = useMemo(() => tous.filter((a) => !univers || a.univers === univers), [tous, univers])
  const parJour = useMemo(() => {
    const m = new Map<string, AlbumDate[]>()
    for (const a of albums) m.set(a.jour, [...(m.get(a.jour) || []), a])
    return m
  }, [albums])
  // Les mois proposés restent les mêmes quelle que soit la catégorie choisie.
  const jours = tous.map((a) => a.jour).sort()
  const dernier = moisDe(jours[jours.length - 1])
  const tousMois = listeMois(moisDe(jours[0]), dernier > moisDe(aujourdhui) ? dernier : moisDe(aujourdhui))
  const [mois, setMois] = useState(depart && tousMois.includes(depart) ? depart : dernier)
  const [sens, setSens] = useState<'avant' | 'apres' | undefined>()
  const [ouvert, setOuvert] = useState<string | null>(null)
  const bande = useRef<HTMLDivElement>(null)
  const fiche = useRef<HTMLDialogElement>(null)
  const origine = useRef<HTMLElement | null>(null)

  const format = (jour: string, o: Intl.DateTimeFormatOptions) => utc(jour).toLocaleDateString(langue, { ...o, timeZone: 'UTC' })
  const nomMois = (m: string) => format(`${m}-01`, { month: 'long', year: 'numeric' })
  const rang = tousMois.indexOf(mois)
  const [an, numero] = mois.split('-').map(Number)
  const vides = (new Date(Date.UTC(an, numero - 1, 1)).getUTCDay() + 6) % 7
  const nombreJours = new Date(Date.UTC(an, numero, 0)).getUTCDate()
  const nombreAlbums = albums.filter((a) => moisDe(a.jour) === mois).length

  const choisir = (m: string | undefined) => {
    if (!m || m === mois) return
    setSens(m > mois ? 'apres' : 'avant')
    setMois(m)
    const u = new URL(location.href)
    u.searchParams.set('mois', m)
    history.replaceState(history.state, '', u)
  }

  // Une catégorie sans album ce mois-ci : le calendrier va à son mois le plus récent.
  useEffect(() => {
    const m = albums.map((x) => moisDe(x.jour)).sort()
    if (m.length && !m.includes(mois)) { setSens(m[m.length - 1] > mois ? 'apres' : 'avant'); setMois(m[m.length - 1]) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [univers])

  // Au retour d'un album, la page vient du cache : le mois consulté se lit dans l'adresse.
  useEffect(() => {
    const m = new URL(location.href).searchParams.get('mois')
    if (m && tousMois.includes(m)) setMois(m)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Le mois choisi reste au centre de la bande.
  useEffect(() => {
    const b = bande.current
    const actif = b?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!b || !actif) return
    const centrer = (behavior: ScrollBehavior) => b.scrollTo({ left: actif.offsetLeft + actif.offsetWidth / 2 - b.clientWidth / 2, behavior })
    centrer(sens && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant')
    // La largeur change (fenêtre, police, styles) : on recentre. Le premier appel ne signale aucun changement.
    let pret = false
    const o = new ResizeObserver(() => { if (pret) centrer('instant'); pret = true })
    o.observe(b); o.observe(actif)
    return () => o.disconnect()
  }, [mois, sens])

  /** La fiche part exactement de la case, puis prend sa place au centre (et l'inverse à la fermeture). */
  const animer = (retour: boolean) => {
    const d = fiche.current
    const c = origine.current
    if (!d || !c || matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    d.scrollTop = 0
    const [r, f] = [c, d].map((e) => e.getBoundingClientRect())
    const s = Math.max(r.width / f.width, r.height / f.height)
    const x = (f.width - r.width / s) / 2
    const y = (f.height - r.height / s) / 2
    const petite = {
      transform: `translate(${r.left + r.width / 2 - f.left - f.width / 2}px, ${r.top + r.height / 2 - f.top - f.height / 2}px) scale(${s})`,
      clipPath: `inset(${y}px ${x}px round ${parseFloat(getComputedStyle(c).borderRadius) / s}px)`,
    }
    const o: KeyframeAnimationOptions = { duration: retour ? 320 : 520, easing: 'cubic-bezier(.2, .8, .2, 1)', direction: retour ? 'reverse' : 'normal', fill: 'both' }
    if (retour) o.easing = 'cubic-bezier(.8, 0, .8, .2)'
    d.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, pseudoElement: '::backdrop' })
    d.querySelector('.fiche-corps')?.animate([{ opacity: 0 }, { opacity: 1, offset: .45 }, { opacity: 1 }], o)
    return d.animate([petite, { transform: 'none', clipPath: `inset(0px 0px round ${getComputedStyle(d).borderRadius})` }], o)
  }

  useEffect(() => {
    if (!ouvert || !fiche.current || fiche.current.open) return
    fiche.current.showModal()
    if (animer(false)) origine.current!.style.opacity = '0'
  }, [ouvert])

  const fermer = () => {
    const a = animer(true)
    if (a) a.onfinish = () => fiche.current?.close()
    else fiche.current?.close()
  }
  const ferme = () => {
    fiche.current?.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    if (origine.current) origine.current.style.opacity = ''
    setOuvert(null)
  }

  const duJour = (ouvert && parJour.get(ouvert)) || []
  return (
    <section className="calendrier" aria-labelledby="calendrier-titre">
      <h2 id="calendrier-titre">{t('calendrier.titre')}</h2>
      <div className="calendrier-mois">
        <button type="button" className="calendrier-fleche" disabled={rang === 0} onClick={() => choisir(tousMois[rang - 1])} aria-label={t('calendrier.moisPrecedent')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg>
        </button>
        <div className="calendrier-bande" ref={bande} role="group" aria-label={t('calendrier.mois')}>
          {tousMois.map((m) => (
            <button key={m} type="button" aria-pressed={m === mois} className={albums.some((a) => moisDe(a.jour) === m) ? 'plein' : undefined} onClick={() => choisir(m)}>{nomMois(m)}</button>
          ))}
        </div>
        <button type="button" className="calendrier-fleche" disabled={rang === tousMois.length - 1} onClick={() => choisir(tousMois[rang + 1])} aria-label={t('calendrier.moisSuivant')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg>
        </button>
      </div>
      <div className="calendrier-semaine" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((j) => <span key={j} className={mois === moisDe(aujourdhui) && j === (utc(aujourdhui).getUTCDay() || 7) ? 'actif' : undefined}>{format(`2024-01-0${j}`, { weekday: 'short' }).replace('.', '')}</span>)}
      </div>
      <ol className="calendrier-jours" key={mois} data-sens={sens}>
        {Array.from({ length: nombreJours }, (_, i) => {
          const jour = `${mois}-${deuxChiffres(i + 1)}`
          const liste = parJour.get(jour)
          return (
            <li key={jour} style={i ? undefined : { gridColumnStart: vides + 1 }} className={jour === aujourdhui ? 'aujourdhui' : undefined} aria-current={jour === aujourdhui ? 'date' : undefined}>
              {liste ? (
                <button type="button" aria-haspopup="dialog" aria-label={`${format(jour, { day: 'numeric', month: 'long', year: 'numeric' })} : ${liste.map((a) => a.titre).join(', ')}`} onClick={(e) => { origine.current = e.currentTarget; setOuvert(jour) }}>
                  <span className="miniatures" data-n={Math.min(liste.length, 3)}>
                    {liste.slice(0, 3).map((a) => a.couverture && <Img key={a.id} p={a.couverture} decor sizes="60px" />)}
                  </span>
                  <span className="numero">{i + 1}</span>
                </button>
              ) : <span className="numero">{i + 1}</span>}
            </li>
          )
        })}
      </ol>
      <p className="calendrier-mention">{t('calendrier.mention')}</p>
      <p className="sr" role="status">{t('calendrier.bilan', { n: nombreAlbums, mois: nomMois(mois) })}</p>

      <dialog ref={fiche} className={`fiche-jour${duJour.length > 1 ? ' plusieurs' : ''}`} aria-labelledby="fiche-jour-titre" onCancel={(e) => { e.preventDefault(); fermer() }} onClose={ferme} onClick={(e) => { if (e.target === e.currentTarget) fermer() }}>
        {ouvert && (
          <div className="fiche-corps">
            <header>
              <h2 id="fiche-jour-titre">{format(ouvert, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
              <button type="button" className="calendrier-fleche" onClick={fermer} aria-label={t('fermer')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg></button>
            </header>
            <ul className="fiche-albums">
              {duJour.map((a) => (
                <li key={a.id}>
                  <Link href={`/galerie/${a.slug}`}>
                    {a.couverture && <Img p={a.couverture} decor sizes="(max-width: 600px) 92vw, 560px" />}
                    <span className="fiche-texte"><strong>{a.titre}</strong><span>{[a.detail, t('photos', { n: a.nombre })].filter(Boolean).join(', ')}</span><span className="souligne">{t('calendrier.voir')}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </section>
  )
}

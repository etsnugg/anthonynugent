'use client'
/* eslint-disable @next/next/no-img-element */
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import feed from '@/contenu/instagram.json'
import { Instagram } from './Marques'
import { useRotation } from './rotation'

type Post = (typeof feed.posts)[number]
const lien = (p: Post) => `https://www.instagram.com/${p.type === 'reel' ? 'reel' : 'p'}/${p.id}/`

/** Aperçu du compte Instagram dans un téléphone : grille à dérouler, puis publications en grand. */
export function TelephoneInstagram({ compte, whatsapp }: { compte: string; whatsapp?: string }) {
  const t = useTranslations('bio')
  const langue = useLocale() === 'en' ? 'en-GB' : 'fr-FR'
  const [ouvert, setOuvert] = useState<string | null>(null)
  const ecran = useRef<HTMLDivElement>(null)
  const grille = useRef(0)
  const revenir = useRef<string | null>(null)
  const telephone = useRef<HTMLDivElement>(null)
  useRotation(telephone)
  const profil = `https://www.instagram.com/${compte}/`
  const nombre = (n: number) => n.toLocaleString(langue)
  const date = (d: string) => new Date(`${d}T12:00`).toLocaleDateString(langue, { day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    const e = ecran.current
    if (!e) return
    if (ouvert) {
      const p = e.querySelector<HTMLElement>(`[data-post="${ouvert}"]`)
      if (p) e.scrollTop = p.offsetTop
      e.parentElement?.querySelector<HTMLElement>('.ig-retour')?.focus({ preventScroll: true })
    } else if (revenir.current) {
      e.scrollTop = grille.current
      e.querySelector<HTMLElement>(`[data-vignette="${revenir.current}"]`)?.focus({ preventScroll: true })
      revenir.current = null
    }
  }, [ouvert])
  const ouvrir = (id: string) => { grille.current = ecran.current?.scrollTop ?? 0; setOuvert(id) }
  const fermer = () => { revenir.current = ouvert; setOuvert(null) }

  return (
    <div className="telephone" ref={telephone} role="group" aria-label={t('apercu', { compte })} onKeyDown={(e) => { if (e.key === 'Escape' && ouvert) fermer() }}>
      <div className="telephone-vue">
      <span className="telephone-ombre" aria-hidden="true" />
      <div className="telephone-ecran">
        <div className="telephone-statut" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 44 14" width="44" height="14" fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1" /><rect x="4.5" y="5.5" width="3" height="7.5" rx="1" /><rect x="9" y="3" width="3" height="10" rx="1" /><rect x="20.5" y="2.5" width="20" height="10" rx="3" fill="none" stroke="currentColor" /><rect x="22.5" y="4.5" width="14" height="6" rx="1.5" /><rect x="41.5" y="5.5" width="1.5" height="4" rx=".7" /></svg></div>
        <div className="ig-barre">
          {ouvert && <button type="button" className="ig-retour" onClick={fermer} aria-label={t('retourGrille')}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 4l-8 8 8 8" /></svg></button>}
          <strong>{ouvert ? t('publications') : compte}</strong>
          <a href={profil} target="_blank" rel="noopener" aria-label={t('instagram', { compte })}><Instagram /></a>
        </div>
        <div className="ig-defile" ref={ecran} tabIndex={0} role="region" aria-label={ouvert ? t('publications') : compte}>
          {ouvert ? feed.posts.map((p) => (
            <article key={p.id} data-post={p.id} className="ig-post">
              <header><img src="/instagram/profil.webp" alt="" width={32} height={32} /><strong>{compte}</strong></header>
              <a href={lien(p)} target="_blank" rel="noopener" aria-label={t('voirPost', { date: date(p.date) })}>
                <img src={`/instagram/${p.id}.webp`} alt="" width={p.l} height={p.h} loading="lazy" decoding="async" />
                {p.type === 'reel' && <span className="ig-lecture" aria-hidden="true" />}
              </a>
              <div><p><strong>{t('jaime', { n: p.aime })}</strong></p><p className="ig-legende"><strong>{compte}</strong> {p.texte}</p><time dateTime={p.date}>{date(p.date)}</time></div>
            </article>
          )) : (
            <>
              <div className="ig-profil">
                <span className="ig-anneau"><img src="/instagram/profil.webp" alt="" width={76} height={76} /></span>
                <dl><div><dt>{t('publications')}</dt><dd>{nombre(feed.publications)}</dd></div><div><dt>{t('abonnes')}</dt><dd>{nombre(feed.abonnes)}</dd></div></dl>
                <p><strong>{feed.nom}</strong><br />{t('igBio')}</p>
                <div className="ig-actions"><a href={profil} target="_blank" rel="noopener">{t('suivre')}</a>{whatsapp && <a href={whatsapp} target="_blank" rel="noopener">{t('contacter')}</a>}</div>
              </div>
              <ul className="ig-grille">
                {feed.posts.map((p) => (
                  <li key={p.id}><button type="button" data-vignette={p.id} onClick={() => ouvrir(p.id)} aria-label={t('ouvrirPost', { date: date(p.date) })}>
                    <img src={`/instagram/${p.id}-v.webp`} alt="" width={360} height={480} loading="lazy" decoding="async" />
                    {p.type !== 'image' && <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">{p.type === 'reel' ? <path d="M6 3.5v17l14-8.5z" /> : <><rect x="3" y="7" width="14" height="14" rx="2.5" /><path d="M8 3h10.500a2.500 2.500 0 0 1 2.500 2.500V16h-2V5H8z" /></>}</svg>}
                  </button></li>
                ))}
              </ul>
              <a className="ig-suite" href={profil} target="_blank" rel="noopener">{t('voirProfil')}</a>
            </>
          )}
        </div>
        <span className="telephone-barre" aria-hidden="true" />
      </div>
      <img className="telephone-corps" src="/telephone/c-12.webp" alt="" width={782} height={1275} decoding="async" />
      <canvas className="telephone-corps" aria-hidden="true" /><canvas className="telephone-reflet" aria-hidden="true" />
      </div>
    </div>
  )
}

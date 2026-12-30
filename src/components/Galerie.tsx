'use client'
import { useTranslations } from 'next-intl'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import type { AlbumVue, PhotoVue } from '@/lib/types'
import { CalendrierAlbums } from './CalendrierAlbums'
import { useCoeurs } from './coeurs'
import { Grille } from './Grille'
import { Img } from './Img'

const CHAMPS = ['univers', 'lieu'] as const
type Filtres = Record<(typeof CHAMPS)[number], string>
const net = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Galerie({ photos, albums, univers, aujourdhui, depart, mois }: { photos: PhotoVue[]; albums: AlbumVue[]; univers: { cle: string; nom: string }[]; aujourdhui: string; depart: Partial<Filtres>; mois?: string }) {
  const t = useTranslations('galerie')
  const [f, setF] = useState<Filtres>({ univers: '', lieu: '', ...depart })
  const [q, setQ] = useState('')
  const mots = useDeferredValue(q)
  const coeurs = useCoeurs()

  useEffect(() => {
    const u = new URL(location.href)
    CHAMPS.forEach((c) => (f[c] ? u.searchParams.set(c, f[c]) : u.searchParams.delete(c)))
    history.replaceState(history.state, '', u)
  }, [f])

  const vues = useMemo(() => {
    const m = net(mots).split(/\s+/).filter(Boolean)
    return photos.filter((p) => CHAMPS.every((c) => !f[c] || p[c] === f[c]) && m.every((x) => net(`${p.alt} ${p.album} ${p.lieu || ''} ${p.legende || ''}`).includes(x)))
  }, [photos, f, mots])

  const lieux = [...new Set(photos.map((p) => p.lieu).filter((x): x is string => Boolean(x)))].sort()
  const nomDe = (cle: string) => univers.find((u) => u.cle === cle)?.nom || cle
  const dates = useMemo(() => albums.flatMap((a) => (a.jour ? [{ id: a.id, slug: a.slug, titre: a.titre, univers: a.univers, detail: [univers.find((u) => u.cle === a.univers)?.nom, a.lieu].filter(Boolean).join(', '), nombre: a.nombre, jour: a.jour, couverture: a.couverture }] : [])), [albums, univers])
  const filtre = CHAMPS.some((c) => f[c]) || q

  return (
    <>
      {albums.length > 0 && (
        <section aria-label={t('albums')} className="albums">
          {albums.map((a) => (
            <Link key={a.id} href={`/galerie/${a.slug}`}>
              {a.couverture && <Img p={a.couverture} decor sizes="260px" />}
              <h2>{a.titre}</h2><p>{nomDe(a.univers)}<br />{t('photos', { n: a.nombre })}</p>
            </Link>
          ))}
        </section>
      )}
      <input className="recherche" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('recherche')} aria-label={t('recherche')} />
      <div className="galerie-choix">
        <div className="categories">
          <h2 id="categories-titre">{t('categories')}</h2>
          <ul aria-labelledby="categories-titre">
            {[{ cle: '', nom: t('tous') }, ...univers].map((u) => (
              <li key={u.cle}>
                <button type="button" aria-pressed={f.univers === u.cle} onClick={() => setF({ ...f, univers: u.cle })}>
                  <span>{u.nom}</span><span className="total" aria-hidden="true">{u.cle ? photos.filter((p) => p.univers === u.cle).length : photos.length}</span>
                </button>
              </li>
            ))}
          </ul>
          {(lieux.length > 1 || f.lieu) && (
            <select aria-label={t('lieu')} value={f.lieu} onChange={(e) => setF({ ...f, lieu: e.target.value })}>
              <option value="">{t('lieu')}</option>
              {lieux.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          )}
          <p className="categories-bilan"><span role="status">{t('photos', { n: vues.length })}</span>{filtre && <button type="button" className="souligne" onClick={() => { setF({ univers: '', lieu: '' }); setQ('') }}>{t('effacer')}</button>}</p>
        </div>
        {dates.length > 0 && <CalendrierAlbums albums={dates} univers={f.univers} aujourdhui={aujourdhui} depart={mois} />}
      </div>
      {vues.length ? <Grille photos={vues} /> : <p className="vide">{t('vide')}</p>}
      {coeurs.length > 0 && (
        <div className="barre-coeurs"><span>{t('jointes', { n: coeurs.length })}</span><Link href="/devis" className="bouton or">{t('joindre')}</Link></div>
      )}
    </>
  )
}

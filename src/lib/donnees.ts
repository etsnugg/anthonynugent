import 'server-only'
import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Album, Photo } from '../payload-types'
import type { AlbumVue, PhotoVue } from './types'
import type { CleUnivers } from './univers'

export const base = () => getPayload({ config })
export const dateLongue = (d: string | null | undefined, langue: string) =>
  d ? new Date(d).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Indian/Reunion' }) : ''
/** Jour calendaire à La Réunion, au format AAAA-MM-JJ. */
export const jourLocal = (d: string | Date = new Date()) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Indian/Reunion' })

export function versVue(p: Photo, a: Album, langue: string): PhotoVue {
  const en = langue === 'en'
  return {
    id: p.id, l: p.width || 3, h: p.height || 2,
    alt: (en && p.altEn) || p.alt || (en && a.titreEn) || a.titre,
    legende: (en && p.legendeEn) || p.legende || undefined,
    univers: a.univers as CleUnivers, album: (en && a.titreEn) || a.titre, albumSlug: a.slug || '', lieu: a.lieu || undefined,
    format: p.format || undefined, teinte: p.teinte || '#232323',
    repere: p.repere || undefined, heure: p.heure || undefined, site: p.site || undefined,
    nuit: typeof p.versionNuit === 'object' ? p.versionNuit?.id : p.versionNuit || undefined,
    prise: [p.prise?.boitier, p.prise?.objectif, p.prise?.reglages].filter(Boolean).join(', ') || undefined,
    telechargeable: Boolean(a.telechargement),
  }
}

export async function photosDe(album: Album, langue: string) {
  const { docs } = await (await base()).find({
    collection: 'photos', depth: 0, pagination: false, sort: ['ordre', 'id'],
    where: { and: [{ album: { equals: album.id } }, { masquee: { not_equals: true } }] },
  })
  return docs.map((p) => versVue(p, album, langue))
}

/** Seul chemin de lecture des pages publiques : albums publics, hors corbeille, photos non masquées. */
export const galeriePublique = cache(async (langue: string) => {
  const p = await base()
  const { docs: albums } = await p.find({ collection: 'albums', depth: 0, pagination: false, sort: '-date', where: { visibilite: { equals: 'public' } } })
  if (!albums.length) return { albums: [] as AlbumVue[], photos: [] as PhotoVue[], vitrines: {} as Record<string, PhotoVue[]> }
  const { docs } = await p.find({
    collection: 'photos', depth: 0, pagination: false, sort: ['ordre', 'id'],
    where: { and: [{ album: { in: albums.map((a) => a.id) } }, { masquee: { not_equals: true } }] },
  })
  const parAlbum = new Map<number, PhotoVue[]>(albums.map((a) => [a.id, []]))
  for (const d of docs) {
    const a = albums.find((x) => x.id === (typeof d.album === 'object' ? d.album?.id : d.album))
    if (a) parAlbum.get(a.id)!.push(versVue(d, a, langue))
  }
  const vues: AlbumVue[] = albums.map((a) => {
    const ph = parAlbum.get(a.id)!
    const c = typeof a.couverture === 'object' ? a.couverture?.id : a.couverture
    return { id: a.id, slug: a.slug || '', titre: (langue === 'en' && a.titreEn) || a.titre, univers: a.univers as CleUnivers, date: a.date || undefined, jour: a.date ? jourLocal(a.date) : undefined, lieu: a.lieu || undefined, description: (langue === 'en' && a.descriptionEn) || a.description || undefined, couverture: ph.find((x) => x.id === c) || ph[0], nombre: ph.length }
  }).filter((a) => a.nombre)
  const vitrines: Record<string, PhotoVue[]> = {}
  for (const a of [...albums].sort((x, y) => Number(y.vitrine) - Number(x.vitrine))) vitrines[a.univers] ||= parAlbum.get(a.id)!
  return { albums: vues, photos: albums.flatMap((a) => parAlbum.get(a.id)!), vitrines }
})

export const reglages = cache(async () => (await base()).findGlobal({ slug: 'reglages', depth: 0 }))
export const formules = cache(async (langue: string) => {
  const { docs } = await (await base()).find({ collection: 'formules', sort: 'ordre', pagination: false })
  const en = langue === 'en'
  return docs.map((f) => ({
    cle: f.cle, nom: (en && f.nomEn) || f.nom, pourQui: (en && f.pourQuiEn) || f.pourQui || '', prix: f.prix, mois: f.unite === 'mois',
    mariage: f.famille === 'mariage', recommandee: Boolean(f.recommandee),
    contenu: (f.contenu || []).map((c) => ({ texte: (en && c.texteEn) || c.texte, detail: (en && c.detailEn) || c.detail || '' })),
  }))
})
export const questions = cache(async (langue: string) => {
  const { docs } = await (await base()).find({ collection: 'faq', sort: 'ordre', pagination: false })
  return docs.map((q) => (langue === 'en' && q.questionEn && q.reponseEn ? { id: q.id, q: q.questionEn, r: q.reponseEn } : langue === 'en' ? null : { id: q.id, q: q.question, r: q.reponse })).filter((x) => x !== null)
})
export const projets = cache(async () => (await (await base()).find({ collection: 'projets', depth: 0, sort: '-date', pagination: false, where: { publie: { equals: true } } })).docs)

/** Portrait de la biographie : photo rangée hors album, avec le rôle « portrait ». */
export const portrait = cache(async () => {
  const { docs } = await (await base()).find({ collection: 'photos', depth: 0, limit: 1, sort: '-createdAt', where: { and: [{ repere: { equals: 'portrait' } }, { masquee: { not_equals: true } }] } })
  return docs[0] as Photo | undefined
})

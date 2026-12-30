'use client'
/* eslint-disable @next/next/no-img-element */
import { useDocumentInfo, useField, useFormFields, useFormInitializing } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import './atelier.css'

type P = { id: number; filename: string; masquee?: boolean }
type Envoi = { fichier: File; etat: 'attente' | 'envoi' | 'erreur'; motif?: string }

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms))
const enLigne = () => navigator.onLine ? Promise.resolve() : new Promise<void>((r) => window.addEventListener('online', () => r(), { once: true }))

const TYPES = 'image/jpeg,image/png,image/webp,image/tiff'
const enImages = (liste: Iterable<File>) => [...liste].filter((f) => TYPES.includes(f.type) && f.type).sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }))

/**
 * Photos déposées avant le premier enregistrement. Elles partent quand l'album existe.
 * `apres` : dernier album connu au moment du dépôt, pour ne jamais les envoyer dans un album plus ancien.
 */
let attente: { fichiers: File[]; couverture?: File; apres: number } | null = null

export function AtelierAlbum() {
  const { id } = useDocumentInfo()
  return id ? <Atelier /> : <Preparation />
}

function Depot({ inactif, deposer, children }: { inactif?: boolean; deposer: (f: File[]) => void; children?: ReactNode }) {
  const [survol, setSurvol] = useState(false)
  const choix = useRef<HTMLInputElement>(null)
  return (
    <div
      className={`atelier-depot${survol ? ' survol' : ''}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setSurvol(true) } }}
      onDragLeave={() => setSurvol(false)}
      onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setSurvol(false); deposer(enImages(e.dataTransfer.files)) } }}
    >
      <p>Glisse tes photos ici, même par centaines.</p>
      <button type="button" disabled={inactif} onClick={() => choix.current?.click()}>Importer des photos</button>
      <input ref={choix} type="file" accept={TYPES} multiple hidden onChange={(e) => { deposer(enImages(e.target.files || [])); e.target.value = '' }} />
      {children}
    </div>
  )
}

/** Aperçu de la couverture, aux deux cadrages du site, et choix de la miniature. */
function Couverture({ vues, choisie, choisir }: { vues: { cle: string | number; src: string; nom: string }[]; choisie?: string | number; choisir: (cle?: string | number) => void }) {
  const titre = useFormFields(([f]) => f.titre?.value as string)
  const vue = vues.find((v) => v.cle === choisie) || vues[0]
  if (!vue) return null
  return (
    <section className="atelier-couverture" aria-labelledby="atelier-couverture">
      <h3 id="atelier-couverture">Couverture de l’album</h3>
      <div>
        <div className="atelier-apercu">
          <figure><img className="carte" src={vue.src} alt={`Aperçu dans la galerie : ${vue.nom}`} /><figcaption><strong>{titre || 'Titre de l’album'}</strong>Dans la galerie</figcaption></figure>
          <figure><img className="rond" src={vue.src} alt="" /><figcaption>Dans le calendrier</figcaption></figure>
        </div>
        <div className="atelier-choix">
          <p>Clique sur une photo pour en faire la couverture.</p>
          <ul>
            {vues.map((v) => (
              <li key={v.cle}><button type="button" aria-pressed={v === vue} aria-label={`Couverture : ${v.nom}`} onClick={() => choisir(v.cle)}><img src={v.src} alt="" loading="lazy" /></button></li>
            ))}
          </ul>
          {vue.cle === choisie && <button type="button" onClick={() => choisir(undefined)}>Reprendre la première photo</button>}
        </div>
      </div>
    </section>
  )
}

/** Album pas encore enregistré : les photos se préparent ici et partent à la sauvegarde. */
function Preparation() {
  const [photos, setPhotos] = useState<{ cle: string; fichier: File; src: string }[]>([])
  const [couverture, setCouverture] = useState<string>()
  const [apres, setApres] = useState<number>()
  const numero = useRef(0)
  const { setValue: cocherAlbumEntier } = useField<boolean>({ path: 'telechargementAlbum' })

  // Réglage par défaut d'un nouvel album : les deux téléchargements sont permis.
  const chargement = useFormInitializing()
  useEffect(() => {
    if (chargement) return
    const t = setTimeout(() => cocherAlbumEntier(true, true))
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chargement])

  useEffect(() => {
    attente = null
    fetch('/api/albums?sort=-id&limit=1&depth=0&trash=true', { credentials: 'include' }).then((r) => r.json()).then((j) => setApres(j.docs?.[0]?.id ?? 0)).catch(() => {})
  }, [])
  useEffect(() => {
    if (apres === undefined) return
    attente = photos.length ? { fichiers: photos.map((p) => p.fichier), couverture: photos.find((p) => p.cle === couverture)?.fichier, apres } : null
  }, [photos, couverture, apres])

  const ajouter = (fichiers: File[]) => setPhotos((l) => [...l, ...fichiers.map((fichier) => ({ cle: `n${numero.current++}`, fichier, src: URL.createObjectURL(fichier) }))])
  const retirer = (cle: string) => setPhotos((l) => l.filter((p) => { if (p.cle === cle) URL.revokeObjectURL(p.src); return p.cle !== cle }))

  return (
    <div className="atelier">
      <h2>Photos</h2>
      <Depot inactif={apres === undefined} deposer={ajouter} />
      <p className="atelier-info" role="status">{photos.length ? `${photos.length} photo${photos.length > 1 ? 's prêtes' : ' prête'}. L’envoi démarre quand tu cliques sur Sauvegarder, en haut de la page.` : 'Tu peux déjà choisir tes photos : elles partiront à la sauvegarde de l’album.'}</p>
      <Couverture vues={photos.map((p) => ({ cle: p.cle, src: p.src, nom: p.fichier.name }))} choisie={couverture} choisir={(c) => setCouverture(c as string | undefined)} />
      {photos.length > 0 && (
        <div className="atelier-grille">
          {photos.map((p) => <figure key={p.cle}><img src={p.src} alt={p.fichier.name} loading="lazy" /><figcaption><button type="button" onClick={() => retirer(p.cle)}>Retirer</button></figcaption></figure>)}
        </div>
      )}
    </div>
  )
}

function Atelier() {
  const { id, savedDocumentData, setData } = useDocumentInfo()
  // Sans cette date, l'admin croit que l'album a été modifié ailleurs et bloque la page.
  const synchroniser = (d: object) => setData({ ...savedDocumentData, ...d })
  const visibilite = useFormFields(([f]) => f.visibilite?.value as string)
  const [photos, setPhotos] = useState<P[]>([])
  const [total, setTotal] = useState(0)
  const [faits, setFaits] = useState(0)
  const [erreurs, setErreurs] = useState<Envoi[]>([])
  const [message, setMessage] = useState('')
  const [jeton, setJeton] = useState<string>()
  const { value: champ, setValue: setCouverture } = useField<number | { id: number } | null>({ path: 'couverture' })
  const couverture = (typeof champ === 'object' ? champ?.id : champ) || undefined
  const chemin = usePathname()
  const tire = useRef<number | null>(null)
  const enCours = total > 0 && faits + erreurs.length < total

  const charger = useCallback(async () => {
    if (!id) return
    const r = await fetch(`/api/photos?where[album][equals]=${id}&sort=ordre&limit=2000&depth=0`, { credentials: 'include' })
    if (r.ok) setPhotos((await r.json()).docs)
  }, [id])

  useEffect(() => { void charger() }, [charger])
  useEffect(() => {
    const d = savedDocumentData as { jeton?: string } | undefined
    if (d?.jeton) setJeton(d.jeton)
  }, [savedDocumentData])
  useEffect(() => {
    if (!enCours) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [enCours])

  const envoyerUne = async (fichier: File, ordre: number) => {
    for (let essai = 0; ; essai++) {
      await enLigne()
      try {
        const corps = new FormData()
        corps.append('file', fichier)
        corps.append('_payload', JSON.stringify({ album: id, ordre }))
        const r = await fetch('/api/photos', { method: 'POST', body: corps, credentials: 'include' })
        if (r.ok) return (await r.json()).doc.id as number
        const j = await r.json().catch(() => null)
        const motif = j?.errors?.[0]?.message || `Erreur ${r.status}`
        if (r.status < 500 || essai >= 4) throw Object.assign(new Error(motif), { final: true })
      } catch (e) {
        if ((e as { final?: boolean }).final || essai >= 6) throw e
      }
      await attendre(1000 * 2 ** essai)
    }
  }

  const deposer = async (images: File[], enCouverture?: File) => {
    if (!images.length || enCours) return
    setTotal(images.length); setFaits(0); setErreurs([]); setMessage('')
    const file = images.map((fichier, i) => ({ fichier, ordre: photos.length + i }))
    const ouvrier = async () => {
      for (let t = file.shift(); t; t = file.shift()) {
        try { const nouvelle = await envoyerUne(t.fichier, t.ordre); setFaits((n) => n + 1); if (t.fichier === enCouverture) await definirCouverture(nouvelle) }
        catch (e) { const motif = (e as Error).message; const f = t.fichier; setErreurs((x) => [...x, { fichier: f, etat: 'erreur', motif }]) }
      }
    }
    await Promise.all([ouvrier(), ouvrier()])
    await charger()
  }

  const modifier = async (p: P, data: object) => {
    const r = await fetch(`/api/photos/${p.id}`, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    setMessage(r.ok ? 'Enregistré.' : 'La modification n’a pas été enregistrée. Réessaie.')
    await charger()
  }

  const placer = async (de: number, vers: number) => {
    if (de === vers || vers < 0 || vers >= photos.length) return
    const n = [...photos]
    n.splice(vers, 0, n.splice(de, 1)[0])
    setPhotos(n)
    const r = await fetch(`/api/albums/${id}/ordre`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: n.map((p) => p.id) }) })
    setMessage(r.ok ? 'Ordre enregistré.' : 'L’ordre n’a pas été enregistré. Réessaie.')
  }

  const definirCouverture = async (photo: number | null) => {
    const r = await fetch(`/api/albums/${id}`, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ couverture: photo }) })
    if (r.ok) {
      setCouverture(photo, true)
      synchroniser({ couverture: photo, updatedAt: (await r.json()).doc.updatedAt })
    }
    setMessage(r.ok ? 'Couverture enregistrée.' : 'La couverture n’a pas été enregistrée. Réessaie.')
  }

  // Photos préparées pendant la création : elles partent une fois arrivé sur la page de l'album.
  useEffect(() => {
    if (!attente || !chemin.endsWith(`/albums/${id}`)) return
    const a = attente
    attente = null
    if (Number(id) > a.apres) void deposer(a.fichiers, a.couverture)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, chemin])

  const lien = jeton && typeof window !== 'undefined' ? `${window.location.origin}/a/${jeton}` : ''
  const remplacer = async () => {
    if (!confirm('L’ancien lien cessera aussitôt de fonctionner. Créer un nouveau lien ?')) return
    const r = await fetch(`/api/albums/${id}/nouveau-lien`, { method: 'POST', credentials: 'include' })
    if (r.ok) { const d = await r.json(); setJeton(d.jeton); synchroniser(d); setMessage('Nouveau lien créé. L’ancien ne fonctionne plus.') }
    else setMessage('Le lien n’a pas pu être remplacé. Réessaie.')
  }

  return (
    <div className="atelier">
      <h2>Photos</h2>
      {visibilite === 'prive' && lien && (
        <div className="atelier-lien">
          <strong>Lien privé</strong>
          <input readOnly value={lien} onFocus={(e) => e.target.select()} aria-label="Lien privé de l’album" />
          <div className="atelier-actions">
            <button type="button" onClick={() => navigator.clipboard.writeText(lien).then(() => setMessage('Lien copié.'))}>Copier le lien</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Vos photos sont prêtes : ${lien}`)}`} target="_blank" rel="noreferrer">Envoyer par WhatsApp</a>
            <a href={`mailto:?subject=${encodeURIComponent('Vos photos sont prêtes')}&body=${encodeURIComponent(`Bonjour,\n\nVos photos sont ici : ${lien}\n\nAnthony Nugent – Etsnugg Corp`)}`}>Envoyer par e-mail</a>
            <button type="button" onClick={remplacer}>Remplacer le lien</button>
          </div>
        </div>
      )}
      <Depot inactif={enCours} deposer={(f) => void deposer(f)}>
        {total > 0 && (
          <div className="atelier-progres" role="status">
            <progress value={faits} max={total} />
            {enCours ? `${faits} sur ${total} envoyées. Garde cette page ouverte ; l’envoi reprend seul si la connexion coupe.` : `${faits} photos ajoutées.`}
          </div>
        )}
        {erreurs.length > 0 && !enCours && (
          <div className="atelier-erreurs">
            {erreurs.map((e) => <div key={e.fichier.name}>{e.fichier.name} : {e.motif}</div>)}
            <button type="button" onClick={() => void deposer(erreurs.map((e) => e.fichier))}>Réessayer ces photos</button>
          </div>
        )}
      </Depot>
      <p className="atelier-info" role="status">{message || `${photos.length} photo${photos.length > 1 ? 's' : ''}. Glisse une photo pour changer l’ordre.`}</p>
      <Couverture vues={photos.filter((p) => !p.masquee).map((p) => ({ cle: p.id, src: `/img/${p.id}/640`, nom: p.filename }))} choisie={couverture} choisir={(c) => void definirCouverture((c as number | undefined) ?? null)} />
      <div className="atelier-grille">
        {photos.map((p, i) => (
          <figure
            key={p.id} draggable className={p.masquee ? 'masquee' : ''}
            onDragStart={() => { tire.current = i }}
            onDragOver={(e) => { if (tire.current !== null) e.preventDefault() }}
            onDrop={(e) => { if (tire.current !== null) { e.preventDefault(); void placer(tire.current, i); tire.current = null } }}
            onDragEnd={() => { tire.current = null }}
          >
            <a href={`/admin/collections/photos/${p.id}`}><img src={`/img/${p.id}/640`} alt={p.filename} loading="lazy" /></a>
            {couverture === p.id && <b>Couverture</b>}
            <figcaption>
              <button type="button" title="Avancer" aria-label={`Avancer ${p.filename}`} onClick={() => placer(i, i - 1)}>‹</button>
              <button type="button" onClick={() => definirCouverture(p.id)}>Couverture</button>
              <button type="button" onClick={() => modifier(p, { masquee: !p.masquee })}>{p.masquee ? 'Montrer' : 'Masquer'}</button>
              <button type="button" onClick={() => modifier(p, { deletedAt: new Date().toISOString() })}>Corbeille</button>
              <button type="button" title="Reculer" aria-label={`Reculer ${p.filename}`} onClick={() => placer(i, i + 1)}>›</button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

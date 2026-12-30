'use client'
/* eslint-disable @next/next/no-img-element */
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from '@/i18n/navigation'
import { envoyerDevis } from '@/lib/devis'
import type { PhotoVue } from '@/lib/types'
import type { CleUnivers } from '@/lib/univers'
import { basculerCoeur, useCoeurs, viderCoeurs } from './coeurs'
import { Img, url } from './Img'

type Props = { univers: { cle: CleUnivers; nom: string; photo?: PhotoVue }[]; formules: { cle: string; nom: string }[]; publiques: number[]; depart: { univers?: string; formule?: string }; delai: string; telephone?: string | null; whatsapp?: string | null }
type Cle = 'univers' | 'date' | 'commune' | 'nom' | 'email' | 'champs' | 'trop' | 'erreur'

export function FormulaireDevis({ univers, formules, publiques, depart, delai, telephone, whatsapp }: Props) {
  const t = useTranslations('devis')
  const langue = useLocale() as 'fr' | 'en'
  const [etape, setEtape] = useState(depart.univers ? 2 : 1)
  const [d, setD] = useState({ univers: depart.univers || '', date: '', sansDate: false, commune: '', formule: depart.formule || '', message: '', nom: '', email: '', telephone: '', site: '' })
  const [erreur, setErreur] = useState<Cle | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [fini, setFini] = useState(false)
  const coeurs = useCoeurs().filter((id) => publiques.includes(id))
  const [joints, setJoints] = useState(0)
  const titre = useRef<HTMLHeadingElement>(null)
  const premier = useRef(true)
  const aujourdhui = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

  useEffect(() => { if (premier.current) { premier.current = false; return } titre.current?.focus(); scrollTo({ top: 0 }) }, [etape, fini])

  const maj = (x: Partial<typeof d>) => { setD((v) => ({ ...v, ...x })); setErreur(null) }
  const controle = (): Cle | null => {
    if (etape === 1 && !d.univers) return 'univers'
    if (etape === 2) return !d.date && !d.sansDate ? 'date' : d.commune.trim().length < 2 ? 'commune' : null
    if (etape === 4) return d.nom.trim().length < 2 ? 'nom' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim()) ? 'email' : null
    return null
  }
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    const m = controle()
    setErreur(m)
    if (m) { document.getElementById(`d-${m}`)?.focus(); return }
    if (etape < 4) return setEtape(etape + 1)
    setEnvoi(true)
    try {
      const r = await envoyerDevis({ univers: d.univers as CleUnivers, date: d.sansDate ? '' : d.date, commune: d.commune, formule: d.formule, message: d.message, nom: d.nom, email: d.email, telephone: d.telephone, site: d.site, coeurs, langue })
      if (r.ok) { setJoints(coeurs.length); viderCoeurs(); setFini(true) } else setErreur(r.motif)
    } catch { setErreur('erreur') }
    setEnvoi(false)
  }
  const champ = (cle: Cle) => ({ id: `d-${cle}`, 'aria-invalid': erreur === cle || undefined, 'aria-describedby': erreur === cle ? 'd-erreur' : undefined })
  const nomU = univers.find((u) => u.cle === d.univers)?.nom
  const nomF = formules.find((f) => f.cle === d.formule)?.nom
  const jour = d.sansDate || !d.date ? t('aDefinir') : new Date(`${d.date}T12:00`).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'long' })

  const parler = (telephone || whatsapp) && (
    <p className="parler">{t('parler')} {telephone && <a href={`tel:${telephone.replace(/\s/g, '')}`}>{t('appeler', { tel: telephone })}</a>} {whatsapp && <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}>{t('whatsapp')}</a>}</p>
  )

  if (fini) return (
    <div className="devis-fin">
      <h1 ref={titre} tabIndex={-1}>{t('merci')}</h1>
      <p>{t('merciTexte', { nom: d.nom, delai, email: d.email })}</p>
      <h2>{t('recap')}</h2>
      <dl><dt>{t('univers')}</dt><dd>{nomU}</dd><dt>{t('date')}</dt><dd>{jour}</dd><dt>{t('commune')}</dt><dd>{d.commune}</dd><dt>{t('formule')}</dt><dd>{nomF || t('aDefinir')}</dd><dt>{t('coeurs')}</dt><dd>{joints}</dd></dl>
      {parler}
    </div>
  )

  return (
    <form className="devis" onSubmit={valider} noValidate>
      <div className="progres" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={etape} aria-label={t('etape', { n: etape })}>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= etape ? 'fait' : ''} />)}</div>
      <p className="etape">{t('etape', { n: etape })}</p>
      <h1 ref={titre} tabIndex={-1}>{t(`q${etape}` as 'q1')}</h1>

      {etape === 1 && (
        <div className="choix-univers" role="radiogroup" aria-label={t('q1')} id="d-univers" tabIndex={-1}>
          {univers.map((u) => (
            <label key={u.cle} className={d.univers === u.cle ? 'choisi' : ''}>
              <input type="radio" name="univers" value={u.cle} checked={d.univers === u.cle} onChange={() => maj({ univers: u.cle })} />
              {u.photo && <Img p={u.photo} decor sizes="(max-width: 700px) 50vw, 220px" />}<span>{u.nom}</span>
            </label>
          ))}
        </div>
      )}
      {etape === 2 && (
        <div className="champs">
          <label htmlFor="d-date">{t('date')}</label>
          <input {...champ('date')} type="date" min={aujourdhui} value={d.date} disabled={d.sansDate} onChange={(e) => maj({ date: e.target.value })} />
          <label className="case"><input type="checkbox" checked={d.sansDate} onChange={(e) => maj({ sansDate: e.target.checked })} /> {t('nonFixee')}</label>
          <label htmlFor="d-commune">{t('commune')}</label>
          <input {...champ('commune')} type="text" autoComplete="address-level2" maxLength={120} value={d.commune} onChange={(e) => maj({ commune: e.target.value })} />
        </div>
      )}
      {etape === 3 && (
        <div className="champs">
          <p>{t('facultatif')}</p>
          <fieldset><legend>{t('formule')}</legend>
            {[...formules, { cle: '', nom: t('nesaitpas') }].map((f) => <label key={f.cle} className={`case${d.formule === f.cle ? ' choisi' : ''}`}><input type="radio" name="formule" checked={d.formule === f.cle} onChange={() => maj({ formule: f.cle })} /> {f.nom}</label>)}
          </fieldset>
          <label htmlFor="d-message">{t('message')}</label>
          <textarea id="d-message" rows={5} maxLength={4000} value={d.message} onChange={(e) => maj({ message: e.target.value })} />
        </div>
      )}
      {etape === 4 && (
        <div className="champs">
          <label htmlFor="d-nom">{t('nom')}</label>
          <input {...champ('nom')} type="text" autoComplete="name" maxLength={120} value={d.nom} onChange={(e) => maj({ nom: e.target.value })} />
          <label htmlFor="d-email">{t('email')}</label>
          <input {...champ('email')} type="email" autoComplete="email" maxLength={200} value={d.email} onChange={(e) => maj({ email: e.target.value })} />
          <label htmlFor="d-tel">{t('telephone')}</label>
          <input id="d-tel" type="tel" autoComplete="tel" maxLength={40} value={d.telephone} onChange={(e) => maj({ telephone: e.target.value })} />
          <input className="piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={d.site} onChange={(e) => maj({ site: e.target.value })} />
          <p className="donnees">{t('donnees')} <Link href="/confidentialite" target="_blank">{t('confidentialite')}</Link>.</p>
        </div>
      )}

      {coeurs.length > 0 && etape > 2 && (
        <div className="joints"><h2>{t('coeurs')}</h2><div>{coeurs.map((id) => <button key={id} type="button" onClick={() => basculerCoeur(id)} aria-label={t('retirer')} title={t('retirer')}><img src={url(id, 640)} alt="" /></button>)}</div></div>
      )}
      <p id="d-erreur" className="erreur" role="alert">{erreur && t(`erreurs.${erreur}`)}</p>
      <div className="deux-boutons">
        {etape > 1 && <button type="button" className="bouton contour" onClick={() => { setErreur(null); setEtape(etape - 1) }}>{t('retour')}</button>}
        <button type="submit" className="bouton" disabled={envoi}>{envoi ? t('envoi') : etape === 4 ? t('envoyer') : t('suivant')}</button>
      </div>
      {parler}
    </form>
  )
}

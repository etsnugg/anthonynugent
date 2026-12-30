'use server'
import { headers } from 'next/headers'
import { z } from 'zod'
import { base, reglages } from './donnees'
import { CLES_UNIVERS, nomUnivers } from './univers'

const schema = z.object({
  univers: z.enum(CLES_UNIVERS),
  date: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  commune: z.string().trim().min(2).max(120),
  formule: z.string().max(60),
  message: z.string().trim().max(4000),
  nom: z.string().trim().min(2).max(120),
  email: z.string().trim().max(200).pipe(z.email()),
  telephone: z.string().trim().max(40),
  coeurs: z.array(z.number().int().positive()).max(60),
  langue: z.enum(['fr', 'en']),
  site: z.string().max(200),
})
export type DemandeDevis = z.input<typeof schema>
export type ResultatDevis = { ok: true } | { ok: false; motif: 'champs' | 'trop' | 'erreur' }

const passages = new Map<string, number[]>()
const e = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function gabarit(titre: string, intro: string, lignes: [string, string][], fin: string) {
  const rangs = lignes.map(([a, b]) => `<tr><td style="padding:10px 16px 10px 0;border-bottom:1px solid #D4A021;vertical-align:top;color:#5A5348">${e(a)}</td><td style="padding:10px 0;border-bottom:1px solid #D4A021;font-weight:500">${e(b).replace(/\n/g, '<br>')}</td></tr>`).join('')
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#FFF7D6;font-family:Rubik,Arial,sans-serif;color:#232323"><div style="background:#232323;color:#FFF7D6;padding:20px 28px;font-weight:800;font-size:18px">ETSNUGG CORP</div><div style="max-width:620px;padding:28px"><h1 style="font-size:24px;font-weight:800;margin:0 0 14px">${e(titre)}</h1><p style="color:#5A5348;line-height:1.55">${e(intro)}</p><table style="border-collapse:collapse;width:100%;font-size:15px">${rangs}</table><p style="color:#5A5348;line-height:1.55">${e(fin)}</p></div></body>`
}
const texte = (lignes: [string, string][]) => lignes.map(([a, b]) => `${a} : ${b}`).join('\n')

export async function envoyerDevis(brut: DemandeDevis): Promise<ResultatDevis> {
  const lu = schema.safeParse(brut)
  if (!lu.success) return { ok: false, motif: 'champs' }
  const d = lu.data
  if (d.site) return { ok: true } // champ piège rempli par un robot

  const h = await headers()
  const ip = h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'local'
  const recents = (passages.get(ip) || []).filter((t) => t > Date.now() - 3600_000)
  if (recents.length >= 8) return { ok: false, motif: 'trop' }
  passages.set(ip, [...recents, Date.now()])

  const payload = await base()
  const en = d.langue === 'en'
  let coeurs: { id: number; filename?: string | null }[] = []
  try {
    if (d.coeurs.length) {
      coeurs = (await payload.find({
        collection: 'photos', depth: 0, pagination: false,
        where: { and: [{ id: { in: d.coeurs } }, { 'album.visibilite': { equals: 'public' } }, { masquee: { not_equals: true } }] },
      })).docs
    }
    await payload.create({
      collection: 'devis',
      data: { univers: d.univers, dateSouhaitee: d.date, commune: d.commune, formule: d.formule, message: d.message, nom: d.nom, email: d.email, telephone: d.telephone, langue: d.langue, statut: 'nouvelle', coupsDeCoeur: coeurs.map((c) => c.id) },
    })
  } catch (err) {
    payload.logger.error(err)
    return { ok: false, motif: 'erreur' }
  }

  // La demande est enregistrée : un e-mail en panne ne doit pas la faire échouer.
  const r = await reglages()
  const jour = d.date ? d.date.split('-').reverse().join('/') : ''
  const nomFormule = d.formule ? (await payload.find({ collection: 'formules', where: { cle: { equals: d.formule } }, limit: 1 })).docs[0] : null
  const formule = (nom?: string | null) => nom && (nomFormule?.famille === 'mariage' ? `${en ? 'Wedding' : 'Mariage'}, ${nom}` : nom)
  const pour = process.env.DEVIS_EMAIL || r.email
  const lignes: [string, string][] = [
    ['Nom', d.nom], ['E-mail', d.email], ['Téléphone', d.telephone || 'Non donné'], ['Univers', nomUnivers(d.univers, 'fr')],
    ['Date', jour || 'Pas encore fixée'], ['Commune', d.commune], ['Formule', (nomFormule?.famille === 'mariage' ? `Mariage, ${nomFormule.nom}` : nomFormule?.nom) || 'Ne sait pas'], ['Besoin', d.message || 'Non précisé'],
    ['Coups de cœur', coeurs.map((c) => c.filename).join('\n') || 'Aucun'], ['Langue', en ? 'Anglais' : 'Français'],
  ]
  const recap: [string, string][] = en
    ? [['Type of shoot', nomUnivers(d.univers, 'en')], ['Date', jour || 'Not set yet'], ['Location', d.commune], ['Package', formule(nomFormule?.nomEn || nomFormule?.nom) || 'Not sure yet'], ['Favourite photos', String(coeurs.length)]]
    : [['Univers', nomUnivers(d.univers, 'fr')], ['Date', jour || 'Pas encore fixée'], ['Commune', d.commune], ['Formule', formule(nomFormule?.nom) || 'À définir'], ['Coups de cœur', String(coeurs.length)]]
  const envois = [
    payload.sendEmail({
      to: d.email, subject: en ? 'Your quote request – Etsnugg Corp' : 'Votre demande de devis – Etsnugg Corp', text: texte(recap),
      html: gabarit(en ? 'Request received' : 'Demande reçue', en ? `Thank you ${d.nom}. I will reply within ${r.delaiReponseEn || '48 hours'}.` : `Merci ${d.nom}. Je vous réponds sous ${r.delaiReponse || '48 heures'}.`, recap, 'Anthony Nugent – Etsnugg Corp'),
    }),
  ]
  if (pour || !process.env.SMTP_HOST) {
    envois.push(payload.sendEmail({ to: pour || 'anthony (adresse à renseigner)', replyTo: d.email, subject: `Devis : ${nomUnivers(d.univers, 'fr')}, ${d.commune}, ${d.nom.replace(/[\r\n]+/g, ' ')}`, text: texte(lignes), html: gabarit('Nouvelle demande de devis', 'Reçue depuis le site.', lignes, 'La demande est aussi dans l’espace admin, rubrique Demandes de devis.') }))
  }
  for (const x of await Promise.allSettled(envois)) if (x.status === 'rejected') payload.logger.error(x.reason)
  return { ok: true }
}

/**
 * Démarrage en ligne. Tant que le disque ne contient pas la base, le site n'est pas lancé : une page d'attente répond,
 * et seul l'envoi des données depuis le Mac est accepté, avec la clé TRANSFERT_CLE. Ainsi personne ne peut créer
 * le premier compte admin à la place d'Anthony. Une fois la base en place, cette porte n'existe plus.
 */
import { spawn } from 'node:child_process'
import { createHash, timingSafeEqual } from 'node:crypto'
import { createWriteStream, existsSync } from 'node:fs'
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createClient } from '@libsql/client'

const DONNEES = path.resolve(process.env.DOSSIER_DONNEES || 'data')
const BASE = path.join(DONNEES, 'etsnugg.db')
const PORT = process.env.PORT || '3000'
const MAX = 200 * 1024 * 1024

function lancer() {
  const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '0.0.0.0', '-p', PORT], { stdio: 'inherit' })
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => site.kill(s))
  site.on('exit', (code) => process.exit(code ?? 0))
}

const empreinte = (t) => createHash('sha256').update(String(t)).digest()
const autorise = (req) => {
  const cle = process.env.TRANSFERT_CLE || ''
  return cle.length >= 24 && timingSafeEqual(empreinte(req.headers['x-cle'] || ''), empreinte(cle))
}
/** Seulement la base et les photos, sans sous-dossier ni « .. ». */
const cible = (nom) => {
  if (nom === 'etsnugg.db') return path.join(DONNEES, 'etsnugg.db.recu')
  const m = /^photos\/(originaux|ecran)\/([^/\\\0]+)$/.exec(nom)
  return m && m[2] !== '.' && m[2] !== '..' ? path.join(DONNEES, 'photos', m[1], m[2]) : null
}

/** La base reçue doit être saine, et chaque photo qu'elle cite doit être sur le disque. */
async function verifier(fichier) {
  const c = createClient({ url: `file:${fichier}` })
  try {
    const un = async (q) => Object.values((await c.execute(q)).rows[0])[0]
    if ((await un('pragma integrity_check')) !== 'ok') throw new Error('base abîmée')
    if (!Number(await un('select count(*) from users'))) throw new Error('aucun compte admin dans la base')
    const { rows } = await c.execute('select filename from photos where filename is not null')
    const presents = new Set((await readdir(path.join(DONNEES, 'photos/originaux'))).map((n) => n.normalize('NFC')))
    const manquantes = rows.filter((r) => !presents.has(String(r.filename).normalize('NFC')))
    if (manquantes.length) throw new Error(`${manquantes.length} photo(s) manquante(s)`)
    return { photos: rows.length, albums: Number(await un('select count(*) from albums')) }
  } finally { c.close() }
}

function attendre() {
  const serveur = http.createServer(async (req, res) => {
    const repondre = (code, corps) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(corps)) }
    try {
      const url = new URL(req.url, 'http://x')
      if (!url.pathname.startsWith('/transfert')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' })
        return res.end('<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width"><title>Etsnugg Corp</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#232323;color:#FFF7D6;font:600 20px sans-serif"><p>Le site arrive bientôt.</p>')
      }
      if (!autorise(req)) return repondre(404, { erreur: 'Introuvable' })
      if (req.method === 'PUT' && url.pathname === '/transfert/fichier') {
        const f = cible((url.searchParams.get('nom') || '').normalize('NFC'))
        if (!f) return repondre(400, { erreur: 'nom refusé' })
        const taille = Number(req.headers['content-length'])
        if (!(taille > 0 && taille <= MAX)) return repondre(413, { erreur: 'taille refusée' })
        await mkdir(path.dirname(f), { recursive: true })
        const partiel = `${f}.partiel`
        await pipeline(req, createWriteStream(partiel))
        if ((await stat(partiel)).size !== taille) { await rm(partiel, { force: true }); return repondre(400, { erreur: 'fichier incomplet' }) }
        await rename(partiel, f)
        return repondre(200, { ok: true })
      }
      if (req.method === 'GET' && url.pathname === '/transfert/fichier') {
        const f = cible((url.searchParams.get('nom') || '').normalize('NFC'))
        return repondre(200, { taille: f ? await stat(f).then((s) => s.size, () => 0) : 0 })
      }
      if (req.method === 'POST' && url.pathname === '/transfert/fin') {
        const bilan = await verifier(`${BASE}.recu`)
        await rename(`${BASE}.recu`, BASE)
        res.on('finish', () => { serveur.closeAllConnections(); serveur.close(lancer) })
        res.setHeader('Connection', 'close')
        return repondre(200, bilan)
      }
      return repondre(404, { erreur: 'Introuvable' })
    } catch (e) { console.error(e); if (!res.headersSent) repondre(500, { erreur: e.message }) }
  })
  serveur.requestTimeout = 0
  serveur.listen(Number(PORT), '0.0.0.0', () => console.log('En attente des données du site.'))
}

if (existsSync(BASE)) lancer()
else attendre()

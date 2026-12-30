import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import { Readable } from 'stream'
import { base } from '@/lib/donnees'
import { cheminEcran, creerVersionsEcran, DOSSIER_ORIGINAUX, TAILLES } from '@/lib/images'
import { memeJeton } from '@/lib/jeton'
import type { Album } from '@/payload-types'

export const dynamic = 'force-dynamic'
const refus = () => new Response('Introuvable', { status: 404, headers: { 'Cache-Control': 'no-store' } })

/** Unique porte de sortie des photos. Un refus répond toujours 404, sans dire si la photo existe. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string; taille: string }> }) {
  const { id: brut, taille } = await ctx.params
  const id = Number(brut)
  const originale = taille === 'original'
  if (!Number.isInteger(id) || id < 1 || (!originale && !TAILLES.includes(Number(taille) as never))) return refus()

  const payload = await base()
  const lire = (trash: boolean) => payload.find({ collection: 'photos', where: { id: { equals: id } }, limit: 1, depth: 1, trash }).then((r) => r.docs[0])
  let photo = await lire(false)
  const album = photo && typeof photo.album === 'object' ? (photo.album as Album | null) : null
  const jeton = new URL(req.url).searchParams.get('j')

  let publique = false
  let permis = false
  if (photo && !photo.masquee) {
    if (album && !album.deletedAt) {
      publique = album.visibilite === 'public'
      permis = (publique || memeJeton(jeton, album.jeton)) && (!originale || Boolean(album.telechargement))
    } else if (!album && !photo.album && photo.repere === 'portrait') {
      publique = permis = !originale
    }
  }
  if (!permis) {
    const { user } = await payload.auth({ headers: req.headers })
    if (!user) return refus()
    publique = false
    photo ||= await lire(true)
    if (!photo) return refus()
  }
  if (!photo.filename) return refus()

  const source = path.join(DOSSIER_ORIGINAUX, path.basename(photo.filename))
  const fichier = originale ? source : cheminEcran(id, Number(taille))
  let info = await fsp.stat(fichier).catch(() => null)
  if (!info && !originale && fs.existsSync(source)) {
    await creerVersionsEcran(id, source)
    info = await fsp.stat(fichier).catch(() => null)
  }
  if (!info) return refus()

  const entetes: Record<string, string> = {
    'Content-Type': originale ? photo.mimeType || 'application/octet-stream' : 'image/webp',
    'Content-Length': String(info.size),
    'Cache-Control': originale ? 'private, no-store' : publique ? 'public, max-age=600' : 'private, max-age=60',
    'X-Content-Type-Options': 'nosniff',
  }
  if (!publique) entetes['X-Robots-Tag'] = 'noindex'
  if (originale) entetes['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(`Etsnugg Corp - ${photo.filename}`)}`
  return new Response(Readable.toWeb(fs.createReadStream(fichier)) as ReadableStream, { headers: entetes })
}

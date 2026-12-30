import fs from 'fs/promises'
import path from 'path'
import exifr from 'exifr'
import sharp from 'sharp'

/** En ligne, DOSSIER_DONNEES pointe vers le disque permanent. */
export const DOSSIER_DONNEES = path.resolve(/* turbopackIgnore: true */ process.env.DOSSIER_DONNEES || 'data')
export const DOSSIER_ORIGINAUX = path.join(DOSSIER_DONNEES, 'photos/originaux')
export const DOSSIER_ECRAN = path.join(DOSSIER_DONNEES, 'photos/ecran')
export const TAILLES = [640, 1280, 2048] as const
export const SIGNATURE = '© Anthony Nugent – Etsnugg Corp'

export const cheminEcran = (id: number | string, taille: number) => path.join(DOSSIER_ECRAN, `${id}-${taille}.webp`)

/** Versions légères, en sRVB, signées dans leurs métadonnées. L'original n'est jamais modifié. */
export async function creerVersionsEcran(id: number | string, source: Buffer | string) {
  await fs.mkdir(DOSSIER_ECRAN, { recursive: true })
  for (const taille of TAILLES) {
    await sharp(source, { limitInputPixels: false })
      .rotate()
      .resize({ width: taille, height: taille, fit: 'inside', withoutEnlargement: true })
      .withExif({ IFD0: { Copyright: '(c) Anthony Nugent - Etsnugg Corp', Artist: 'Anthony Nugent' } })
      .webp({ quality: taille === 2048 ? 84 : 80 })
      .toFile(cheminEcran(id, taille))
  }
}

export async function supprimerVersionsEcran(id: number | string) {
  await Promise.all(TAILLES.map((t) => fs.rm(cheminEcran(id, t), { force: true })))
}

function nommerCouleur(r: number, v: number, b: number) {
  const max = Math.max(r, v, b), min = Math.min(r, v, b), d = max - min
  let h = 0
  if (d) {
    if (max === r) h = ((v - b) / d + 6) % 6
    else if (max === v) h = (b - r) / d + 2
    else h = (r - v) / d + 4
    h *= 60
  }
  if (h < 14 || h >= 340) return 'rouge'
  if (h < 42) return 'orange'
  if (h < 68) return 'jaune'
  if (h < 165) return 'vert'
  if (h < 255) return 'bleu'
  return 'violet'
}

export async function analyser(source: Buffer) {
  const { data, info } = await sharp(source, { limitInputPixels: false })
    .rotate().resize(64, 64, { fit: 'inside' }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const poids: Record<string, number> = {}
  let sombre = 0, clair = 0, sr = 0, sv = 0, sb = 0, vif = 0
  const n = info.width * info.height
  for (let i = 0; i < data.length; i += info.channels) {
    const [r, v, b] = [data[i], data[i + 1], data[i + 2]]
    sr += r; sv += v; sb += b
    const max = Math.max(r, v, b), sat = max ? (max - Math.min(r, v, b)) / max : 0
    if (max < 45) { sombre++; continue }
    if (max > 215 && sat < 0.15) { clair++; continue }
    if (sat < 0.22) continue
    const p = sat * (max / 255)
    vif += p
    const c = nommerCouleur(r, v, b)
    poids[c] = (poids[c] || 0) + p
  }
  const tri = Object.entries(poids).sort((a, b) => b[1] - a[1])
  let couleur = 'neutre'
  if (vif / n > 0.07 && tri[0]) couleur = tri[0][0]
  else if (sombre / n > 0.55) couleur = 'noir'
  else if (clair / n > 0.4) couleur = 'blanc'
  const hex = [sr, sv, sb].map((s) => Math.round(s / n).toString(16).padStart(2, '0')).join('')

  let prise: Record<string, string | null> = {}
  try {
    const e = await exifr.parse(source, ['Make', 'Model', 'LensModel', 'FNumber', 'ExposureTime', 'ISO', 'FocalLength', 'DateTimeOriginal'])
    if (e) {
      prise = {
        boitier: e.Model || null,
        objectif: e.LensModel || null,
        reglages: [
          e.FocalLength && `${Math.round(e.FocalLength)} mm`,
          e.FNumber && `f/${e.FNumber}`,
          e.ExposureTime && (e.ExposureTime < 1 ? `1/${Math.round(1 / e.ExposureTime)} s` : `${e.ExposureTime} s`),
          e.ISO && `ISO ${e.ISO}`,
        ].filter(Boolean).join(', ') || null,
        dateISO: e.DateTimeOriginal instanceof Date && !isNaN(+e.DateTimeOriginal) ? e.DateTimeOriginal.toISOString() : null,
      }
    }
  } catch { /* photo sans informations de prise de vue */ }
  return { couleur, teinte: `#${hex}`, prise }
}

import type { CollectionConfig } from 'payload'
import fs from 'fs/promises'
import path from 'path'
import { lectureAdmin } from '../lib/acces'
import { SITES } from '../lib/carte'
import { DOSSIER_ORIGINAUX, analyser, creerVersionsEcran, supprimerVersionsEcran } from '../lib/images'

export const COULEURS = ['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'noir', 'blanc', 'neutre'] as const

/** Deux envois simultanés ne doivent jamais recevoir le même nom : l'un écraserait l'original de l'autre. */
const reserves = new Set<string>()
async function nomLibre(nom: string) {
  const { name, ext } = path.parse(nom)
  for (let n = 1; ; n++) {
    const essai = n === 1 ? nom : `${name} (${n})${ext}`
    const cle = essai.normalize('NFC').toLowerCase()
    if (reserves.has(cle)) continue
    reserves.add(cle)
    setTimeout(() => reserves.delete(cle), 10 * 60 * 1000).unref()
    if (!(await fs.access(path.join(DOSSIER_ORIGINAUX, essai)).then(() => true, () => false))) return essai
  }
}

export const Photos: CollectionConfig = {
  slug: 'photos',
  labels: { singular: 'Photo', plural: 'Photos' },
  trash: true,
  disableDuplicate: true,
  defaultSort: 'ordre',
  admin: {
    useAsTitle: 'filename',
    group: 'Galerie',
    defaultColumns: ['filename', 'album', 'masquee', 'couleur'],
    description: 'Pour ajouter des photos, ouvre plutôt un album et dépose-les dedans.',
  },
  access: lectureAdmin,
  upload: {
    staticDir: DOSSIER_ORIGINAUX,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'],
    adminThumbnail: ({ doc }) => `/img/${doc.id}/640`,
    crop: false,
    focalPoint: false,
  },
  hooks: {
    beforeOperation: [
      async ({ args, operation, req }) => {
        if (operation === 'create' && req.file?.data) req.file.name = await nomLibre(req.file.name)
        return args
      },
    ],
    beforeChange: [
      async ({ data, req, operation }) => {
        if (req.file?.data) {
          const a = await analyser(req.file.data)
          data.couleur = a.couleur
          data.teinte = a.teinte
          data.prise = a.prise
          const l = data.width || 1, h = data.height || 1
          data.format = l / h > 1.1 ? 'paysage' : h / l > 1.1 ? 'portrait' : 'carre'
        }
        if (operation === 'create' && data.album && (data.ordre === undefined || data.ordre === null)) {
          const { totalDocs } = await req.payload.count({ collection: 'photos', where: { album: { equals: data.album } }, req })
          data.ordre = totalDocs
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, context }) => {
        if (req.file?.data && !context.sansVersions) {
          const original = path.join(DOSSIER_ORIGINAUX, doc.filename)
          const surDisque = await fs.access(original).then(() => true, () => false)
          await creerVersionsEcran(doc.id, surDisque ? original : req.file.data)
        }
        return doc
      },
    ],
    afterDelete: [async ({ id }) => supprimerVersionsEcran(id)],
  },
  fields: [
    { name: 'album', type: 'relationship', relationTo: 'albums', index: true },
    {
      type: 'row',
      fields: [
        { name: 'alt', label: 'Description de l’image', type: 'text', admin: { description: 'Lue par Google et les lecteurs d’écran.' } },
        { name: 'altEn', label: 'Description en anglais', type: 'text' },
      ],
    },
    { name: 'masquee', label: 'Masquée', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'ordre', type: 'number', index: true, admin: { position: 'sidebar' } },
    {
      type: 'collapsible', label: 'Mise en scène dans la page de l’univers', admin: { initCollapsed: true },
      fields: [
        {
          name: 'repere', label: 'Rôle', type: 'select',
          options: [
            { label: 'Culinaire : assiette qui se compose', value: 'plat' },
            { label: 'Hôtel : une pièce de la visite', value: 'piece' },
            { label: 'Tourisme : une activité', value: 'activite' },
            { label: 'Concerts : la foule', value: 'foule' },
            { label: 'Biographie : portrait d’Anthony', value: 'portrait' },
          ],
        },
        { name: 'legende', label: 'Légende courte', type: 'text' },
        { name: 'legendeEn', label: 'Légende en anglais', type: 'text' },
        { name: 'site', label: 'Lieu sur la carte de La Réunion', type: 'select', options: Object.entries(SITES).map(([value, s]) => ({ label: s.nom, value })), admin: { description: 'Place la photo sur la carte de l’univers Hôtellerie et tourisme.' } },
        { name: 'heure', label: 'Heure dans la frise de soirée', type: 'text', admin: { placeholder: '22 h' } },
        {
          name: 'versionNuit', label: 'Même pièce, de nuit', type: 'relationship', relationTo: 'photos',
          admin: { description: 'Fait apparaître la bascule jour / nuit dans la visite.' },
        },
      ],
    },
    {
      type: 'collapsible', label: 'Relevé automatique', admin: { initCollapsed: true },
      fields: [
        { name: 'couleur', label: 'Couleur dominante', type: 'select', options: COULEURS.map((c) => ({ label: c[0].toUpperCase() + c.slice(1), value: c })) },
        { name: 'format', type: 'select', options: [{ label: 'Portrait', value: 'portrait' }, { label: 'Paysage', value: 'paysage' }, { label: 'Carré', value: 'carre' }] },
        { name: 'teinte', type: 'text', admin: { readOnly: true } },
        {
          name: 'prise', label: 'Prise de vue', type: 'group',
          fields: [
            { name: 'boitier', label: 'Boîtier', type: 'text' },
            { name: 'objectif', type: 'text' },
            { name: 'reglages', label: 'Réglages', type: 'text' },
            { name: 'dateISO', label: 'Date', type: 'date' },
          ],
        },
      ],
    },
  ],
}

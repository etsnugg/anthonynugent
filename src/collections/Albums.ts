import type { CollectionConfig } from 'payload'
import { lectureAdmin } from '../lib/acces'
import { nouveauJeton } from '../lib/jeton'
import { enSlug } from '../lib/slug'
import { optionsUnivers } from '../lib/univers'

export const Albums: CollectionConfig = {
  slug: 'albums',
  labels: { singular: 'Album', plural: 'Albums' },
  trash: true,
  disableDuplicate: true,
  defaultSort: '-date',
  admin: {
    useAsTitle: 'titre',
    group: 'Galerie',
    defaultColumns: ['titre', 'visibilite', 'univers', 'date', 'telechargement'],
    description: 'Public : visible dans la galerie. Privé : seulement avec le lien.',
  },
  access: lectureAdmin,
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data) return data
        if (operation === 'create') data.jeton = nouveauJeton()
        if (!data.slug && data.titre) {
          // Deux albums peuvent porter le même titre : « mariage », puis « mariage-2 ».
          const depart = enSlug(data.titre)
          data.slug = depart
          for (let n = 2; (await req.payload.count({ collection: 'albums', where: { slug: { equals: data.slug } }, trash: true, req })).totalDocs; n++) data.slug = `${depart}-${n}`
        }
        else if (data.slug) data.slug = enSlug(data.slug)
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        await req.payload.delete({ collection: 'photos', where: { album: { equals: id } }, req, trash: true })
      },
    ],
  },
  endpoints: [
    {
      path: '/:id/nouveau-lien',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ erreur: 'Connexion requise' }, { status: 401 })
        const jeton = nouveauJeton()
        const { updatedAt } = await req.payload.update({ collection: 'albums', id: Number(req.routeParams?.id), data: { jeton }, req })
        return Response.json({ jeton, updatedAt })
      },
    },
    {
      path: '/:id/ordre',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ erreur: 'Connexion requise' }, { status: 401 })
        const { ids } = (await req.json?.()) as { ids: number[] }
        const album = Number(req.routeParams?.id)
        for (const [ordre, id] of ids.entries()) {
          await req.payload.update({
            collection: 'photos', where: { and: [{ id: { equals: id } }, { album: { equals: album } }] }, data: { ordre }, depth: 0,
          })
        }
        return Response.json({ ok: true })
      },
    },
  ],
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'titre', type: 'text', required: true },
        { name: 'titreEn', type: 'text', label: 'Titre en anglais' },
      ],
    },
    {
      name: 'date', label: 'Date de l’événement', type: 'date',
      admin: {
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, placeholder: 'jj/mm/aaaa',
        description: 'Le client retrouve l’album à cette date dans le calendrier de la galerie. Sans date, ou si l’album est privé, il n’y apparaît pas.',
      },
    },
    { name: 'description', label: 'Description de l’album', type: 'textarea', admin: { description: 'Affichée sous le titre, sur la page de l’album.' } },
    { name: 'descriptionEn', label: 'Description en anglais', type: 'textarea', admin: { rows: 1, description: 'Vide : la version française s’affiche.' } },
    {
      type: 'row',
      fields: [
        { name: 'lieu', type: 'text' },
        { name: 'univers', type: 'select', options: optionsUnivers, required: true },
      ],
    },
    { name: 'atelier', type: 'ui', admin: { components: { Field: '/components/admin/AtelierAlbum#AtelierAlbum' } } },
    {
      name: 'visibilite', label: 'Visibilité', type: 'radio', defaultValue: 'prive', required: true, index: true,
      options: [{ label: 'Privé, par lien', value: 'prive' }, { label: 'Public', value: 'public' }],
      admin: { position: 'sidebar' },
    },
    { name: 'telechargement', label: 'Téléchargement photo par photo', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      name: 'telechargementAlbum', label: 'Téléchargement de l’album entier', type: 'checkbox', defaultValue: false, // coché à la création par l’atelier : changer ce défaut recréerait la table SQLite
      admin: { position: 'sidebar', description: 'Album privé seulement.' },
    },
    {
      name: 'couverture', type: 'relationship', relationTo: 'photos', admin: { hidden: true }, // choisie dans l’atelier ; vide : la première photo
      filterOptions: ({ id }) => (id ? { album: { equals: id } } : false),
    },
    {
      name: 'vitrine', label: 'Album vitrine de l’univers', type: 'checkbox', defaultValue: false,
      admin: { position: 'sidebar', description: 'Ses photos servent à la page de l’univers et à l’accueil. Un seul par univers.' },
    },
    { name: 'slug', label: 'Adresse', type: 'text', unique: true, index: true, admin: { position: 'sidebar', description: 'Créée depuis le titre.' } },
    { name: 'jeton', type: 'text', unique: true, index: true, admin: { hidden: true } },
  ],
}

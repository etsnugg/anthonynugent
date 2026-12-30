import type { CollectionConfig } from 'payload'
import { lectureAdmin } from '../lib/acces'
import { enSlug } from '../lib/slug'
import { optionsUnivers } from '../lib/univers'

export const Projets: CollectionConfig = {
  slug: 'projets',
  labels: { singular: 'Projet', plural: 'Projets' },
  defaultSort: '-date',
  admin: { useAsTitle: 'titre', group: 'Site', defaultColumns: ['titre', 'client', 'date', 'publie'] },
  access: lectureAdmin,
  hooks: {
    beforeValidate: [({ data }) => { if (data) data.slug = enSlug(data.slug || data.titre || ''); return data }],
  },
  fields: [
    { name: 'titre', type: 'text', required: true },
    { type: 'row', fields: [{ name: 'client', type: 'text' }, { name: 'date', type: 'date', admin: { date: { displayFormat: 'dd/MM/yyyy' } } }, { name: 'lieu', type: 'text' }] },
    { name: 'phrase', label: 'Phrase d’accroche', type: 'textarea' },
    { name: 'univers', type: 'select', options: optionsUnivers, required: true },
    { name: 'couverture', type: 'relationship', relationTo: 'photos' },
    {
      name: 'chapitres', type: 'array', labels: { singular: 'Chapitre', plural: 'Chapitres' },
      admin: { description: 'Par exemple : la demande, la soirée, les images.' },
      fields: [
        { name: 'titre', type: 'text', required: true },
        { name: 'texte', type: 'textarea' },
        { name: 'photos', type: 'relationship', relationTo: 'photos', hasMany: true, admin: { description: 'Uniquement des photos d’un album public.' } },
      ],
    },
    { name: 'album', label: 'Album public lié', type: 'relationship', relationTo: 'albums', filterOptions: { visibilite: { equals: 'public' } } },
    { name: 'publie', label: 'Publié', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'À cocher une fois l’accord écrit du client reçu.' } },
    { name: 'slug', label: 'Adresse', type: 'text', unique: true, index: true, admin: { position: 'sidebar' } },
  ],
}

export const Formules: CollectionConfig = {
  slug: 'formules',
  labels: { singular: 'Formule', plural: 'Formules' },
  defaultSort: 'ordre',
  admin: { useAsTitle: 'nom', group: 'Site', defaultColumns: ['nom', 'prix', 'unite', 'ordre'] },
  access: lectureAdmin,
  fields: [
    { type: 'row', fields: [{ name: 'nom', type: 'text', required: true }, { name: 'nomEn', label: 'Nom en anglais', type: 'text' }] },
    { type: 'row', fields: [{ name: 'pourQui', label: 'Pour qui', type: 'text' }, { name: 'pourQuiEn', label: 'Pour qui, en anglais', type: 'text' }] },
    {
      name: 'contenu', label: 'Comprend', type: 'array', labels: { singular: 'Élément', plural: 'Éléments' },
      fields: [
        { type: 'row', fields: [{ name: 'texte', type: 'text', required: true }, { name: 'texteEn', label: 'En anglais', type: 'text' }] },
        { type: 'row', fields: [{ name: 'detail', label: 'Précision', type: 'text', admin: { description: 'Forfaits mariage seulement.' } }, { name: 'detailEn', label: 'Précision en anglais', type: 'text' }] },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'prix', label: 'Prix (€)', type: 'number', required: true, min: 0 },
        { name: 'unite', label: 'Rythme', type: 'select', defaultValue: 'seance', required: true, options: [{ label: 'À la séance', value: 'seance' }, { label: 'Par mois', value: 'mois' }] },
        { name: 'ordre', type: 'number', defaultValue: 0 },
      ],
    },
    { name: 'famille', label: 'Présentation', type: 'select', defaultValue: 'seance', options: [{ label: 'Pièces (séances et abonnement)', value: 'seance' }, { label: 'Faire-part (mariage)', value: 'mariage' }], admin: { position: 'sidebar' } },
    { name: 'recommandee', label: 'Recommandée', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Forfaits mariage : une seule à cocher, elle s’ouvre en premier.' } },
    { name: 'cle', label: 'Repère', type: 'text', unique: true, required: true, admin: { position: 'sidebar', description: 'Préremplit le devis. Exemple : demi-journee.' } },
  ],
}

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Question', plural: 'Questions fréquentes' },
  defaultSort: 'ordre',
  admin: { useAsTitle: 'question', group: 'Site', defaultColumns: ['question', 'ordre'] },
  access: lectureAdmin,
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'reponse', label: 'Réponse', type: 'textarea', required: true },
    { name: 'questionEn', label: 'Question en anglais', type: 'text' },
    { name: 'reponseEn', label: 'Réponse en anglais', type: 'textarea' },
    { name: 'ordre', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}

export const Devis: CollectionConfig = {
  slug: 'devis',
  labels: { singular: 'Demande de devis', plural: 'Demandes de devis' },
  defaultSort: '-createdAt',
  admin: { useAsTitle: 'nom', group: 'Demandes', defaultColumns: ['nom', 'univers', 'dateSouhaitee', 'commune', 'statut', 'createdAt'] },
  access: lectureAdmin,
  fields: [
    {
      name: 'statut', type: 'select', defaultValue: 'nouvelle', required: true, index: true, admin: { position: 'sidebar' },
      options: [
        { label: 'Nouvelle', value: 'nouvelle' }, { label: 'Devis envoyé', value: 'envoye' },
        { label: 'Acceptée', value: 'acceptee' }, { label: 'Perdue', value: 'perdue' },
      ],
    },
    { type: 'row', fields: [{ name: 'nom', type: 'text', required: true }, { name: 'email', type: 'email', required: true }, { name: 'telephone', label: 'Téléphone', type: 'text' }] },
    { type: 'row', fields: [{ name: 'univers', type: 'select', options: optionsUnivers, required: true }, { name: 'dateSouhaitee', label: 'Date', type: 'text', admin: { description: 'Vide : pas encore fixée.' } }, { name: 'commune', type: 'text', required: true }] },
    { name: 'formule', type: 'text', admin: { description: 'Vide : ne sait pas.' } },
    { name: 'message', type: 'textarea' },
    { name: 'coupsDeCoeur', label: 'Coups de cœur', type: 'relationship', relationTo: 'photos', hasMany: true },
    { name: 'langue', type: 'select', defaultValue: 'fr', options: [{ label: 'Français', value: 'fr' }, { label: 'Anglais', value: 'en' }], admin: { position: 'sidebar' } },
    { name: 'notes', label: 'Mes notes', type: 'textarea' },
  ],
}

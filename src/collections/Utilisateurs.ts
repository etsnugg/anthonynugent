import type { CollectionConfig } from 'payload'
import { lectureAdmin } from '../lib/acces'

export const Utilisateurs: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Compte', plural: 'Comptes' },
  admin: { useAsTitle: 'email', group: 'Réglages' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  access: { ...lectureAdmin, admin: ({ req }) => Boolean(req.user) },
  fields: [{ name: 'nom', type: 'text' }],
}

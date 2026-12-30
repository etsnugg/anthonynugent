import type { Access } from 'payload'

/** Toute l'API est fermée au public. Le site lit la base côté serveur, avec ses propres règles. */
export const adminSeul: Access = ({ req }) => Boolean(req.user)
export const lectureAdmin = { read: adminSeul, create: adminSeul, update: adminSeul, delete: adminSeul }

import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Albums } from './collections/Albums'
import { Devis, Faq, Formules, Projets } from './collections/Contenus'
import { Photos } from './collections/Photos'
import { Utilisateurs } from './collections/Utilisateurs'
import { Reglages } from './globals/Reglages'
import { email } from './lib/email'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const JOUR = 24 * 60 * 60 * 1000

export default buildConfig({
  admin: {
    user: Utilisateurs.slug,
    theme: 'light',
    dateFormat: 'dd/MM/yyyy HH:mm',
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' – Etsnugg Corp' },
    components: { beforeDashboard: ['/components/admin/TableauDeBord#TableauDeBord'], graphics: { Logo: '/components/admin/Logo#Logo', Icon: '/components/admin/Logo#Icone' } },
  },
  i18n: { supportedLanguages: { fr }, fallbackLanguage: 'fr' },
  collections: [Albums, Photos, Projets, Formules, Faq, Devis, Utilisateurs],
  globals: [Reglages],
  editor: lexicalEditor(),
  email,
  graphQL: { disable: true },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URL || 'file:./data/etsnugg.db' }, migrationDir: path.resolve(dirname, 'migrations') }),
  upload: { limits: { fileSize: 120 * 1024 * 1024 } },
  sharp,
  onInit: async (payload) => {
    if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.SANS_CORBEILLE) return
    // Corbeille : suppression définitive après 30 jours.
    const vider = async () => {
      const limite = new Date(Date.now() - 30 * JOUR).toISOString()
      for (const collection of ['albums', 'photos'] as const) {
        await payload.delete({ collection, where: { deletedAt: { less_than: limite } }, trash: true }).catch((e) => payload.logger.error(e))
      }
    }
    await vider()
    setInterval(vider, JOUR).unref()
  },
})

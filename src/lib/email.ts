import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { EmailAdapter } from 'payload'
import fs from 'fs/promises'
import path from 'path'

const nom = 'Etsnugg Corp'
const expediteur = process.env.SMTP_USER || 'site@localhost'

/** En local : l'e-mail s'affiche dans le terminal et s'enregistre dans data/emails. */
const emailLocal: EmailAdapter = () => ({
  name: 'local',
  defaultFromAddress: expediteur,
  defaultFromName: nom,
  sendEmail: async (m) => {
    const dossier = path.join(path.resolve(/* turbopackIgnore: true */ process.env.DOSSIER_DONNEES || 'data'), 'emails')
    await fs.mkdir(dossier, { recursive: true })
    const fichier = path.join(dossier, `${new Date().toISOString().replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 6)}.html`)
    await fs.writeFile(fichier, String(m.html || m.text || ''))
    console.log(`\n--- E-mail (non envoyé, mode local) ---\nÀ : ${m.to}\nObjet : ${m.subject}\n${m.text || ''}\nCopie : ${fichier}\n`)
    return { fichier }
  },
})

export const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: expediteur,
      defaultFromName: nom,
      transportOptions: { host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } },
    })
  : emailLocal

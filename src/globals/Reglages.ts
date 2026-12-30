import type { GlobalConfig } from 'payload'
import { adminSeul } from '../lib/acces'

export const Reglages: GlobalConfig = {
  slug: 'reglages',
  label: 'Coordonnées et mentions légales',
  admin: { group: 'Réglages' },
  access: { read: adminSeul, update: adminSeul },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'telephone', label: 'Téléphone', type: 'text', admin: { placeholder: '0692 00 00 00' } },
        { name: 'whatsapp', label: 'WhatsApp', type: 'text', admin: { placeholder: '262692000000', description: 'Chiffres seuls, avec 262.' } },
        { name: 'email', label: 'E-mail de contact', type: 'email', admin: { description: 'Reçoit aussi les demandes de devis.' } },
      ],
    },
    { type: 'row', fields: [{ name: 'delaiReponse', label: 'Délai de réponse', type: 'text', defaultValue: '48 heures' }, { name: 'delaiReponseEn', label: 'Délai de réponse, en anglais', type: 'text', defaultValue: '48 hours' }] },
    { name: 'instagram', type: 'text', defaultValue: 'etsnugg.corp' },
    { name: 'adresse', label: 'Adresse professionnelle', type: 'textarea' },
    { type: 'row', fields: [{ name: 'siret', label: 'SIRET', type: 'text' }, { name: 'tva', label: 'TVA', type: 'text', admin: { placeholder: 'TVA non applicable, art. 293 B du CGI' } }] },
    { name: 'hebergeur', label: 'Hébergeur (nom, adresse, téléphone)', type: 'textarea' },
  ],
}

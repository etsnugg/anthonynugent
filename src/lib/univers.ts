export const UNIVERS = [
  { cle: 'culinaire', nom: 'Culinaire', nomEn: 'Food', anglais: false },
  { cle: 'hotellerie-tourisme', nom: 'Hôtellerie et tourisme', nomEn: 'Hospitality and travel', anglais: true },
  { cle: 'corporate', nom: 'Corporate', nomEn: 'Corporate', anglais: false },
  { cle: 'events', nom: 'Events', nomEn: 'Events', anglais: false },
  { cle: 'concerts-festivals', nom: 'Concerts et festivals', nomEn: 'Concerts and festivals', anglais: false },
  { cle: 'mariage-portrait', nom: 'Mariage et portrait', nomEn: 'Weddings and portraits', anglais: true },
  { cle: 'sport-bien-etre', nom: 'Sport et bien-être', nomEn: 'Sport and wellness', anglais: false },
] as const

export type CleUnivers = (typeof UNIVERS)[number]['cle']
export const CLES_UNIVERS = UNIVERS.map((u) => u.cle) as [CleUnivers, ...CleUnivers[]]
export const optionsUnivers = UNIVERS.map((u) => ({ label: u.nom, value: u.cle }))
export const nomUnivers = (cle: string, langue: string) => {
  const u = UNIVERS.find((x) => x.cle === cle)
  return u ? (langue === 'en' ? u.nomEn : u.nom) : cle
}

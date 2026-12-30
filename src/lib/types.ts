import type { CleUnivers } from './univers'

export type PhotoVue = {
  id: number
  l: number
  h: number
  alt: string
  legende?: string
  univers: CleUnivers
  album: string
  albumSlug: string
  lieu?: string
  format?: string
  teinte: string
  repere?: string
  heure?: string
  site?: string
  nuit?: number
  prise?: string
  telechargeable: boolean
}
export type AlbumVue = { id: number; slug: string; titre: string; univers: CleUnivers; date?: string; jour?: string; lieu?: string; description?: string; couverture?: PhotoVue; nombre: number }

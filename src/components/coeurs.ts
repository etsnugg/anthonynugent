'use client'
import { useSyncExternalStore } from 'react'

const CLE = 'etsnugg-coeurs'
const vide: number[] = []
let brut = '', ids = vide
const lire = () => {
  let v = ''
  try { v = localStorage.getItem(CLE) || '' } catch { return ids }
  if (v !== brut) {
    brut = v
    try { ids = (JSON.parse(v || '[]') as unknown[]).filter((x): x is number => Number.isInteger(x)) } catch { ids = vide }
  }
  return ids
}
const abonner = (f: () => void) => {
  window.addEventListener('storage', f); window.addEventListener('coeurs', f)
  return () => { window.removeEventListener('storage', f); window.removeEventListener('coeurs', f) }
}
const ecrire = (n: number[]) => {
  try { localStorage.setItem(CLE, JSON.stringify(n)) } catch { ids = n }
  window.dispatchEvent(new Event('coeurs'))
}
export const useCoeurs = () => useSyncExternalStore(abonner, lire, () => vide)
export const basculerCoeur = (id: number) => { const c = lire(); ecrire(c.includes(id) ? c.filter((x) => x !== id) : [...c, id].slice(-60)) }
export const viderCoeurs = () => ecrire([])
export const lireCoeurs = lire

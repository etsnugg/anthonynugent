import type { KeyboardEvent } from 'react'

/** Flèches, Début et Fin dans une liste d'onglets : déplace le choix et le focus. */
export function auClavier(e: KeyboardEvent<HTMLElement>, actif: number, n: number, choisir: (i: number) => void) {
  const i = { ArrowRight: actif + 1, ArrowDown: actif + 1, ArrowLeft: actif - 1, ArrowUp: actif - 1, Home: 0, End: n - 1 }[e.key]
  if (i === undefined) return
  e.preventDefault()
  const j = (i + n) % n
  choisir(j)
  e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[j]?.focus()
}
export const mouvementReduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches

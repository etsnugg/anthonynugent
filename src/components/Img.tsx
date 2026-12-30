/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react'
import type { PhotoVue } from '@/lib/types'

export const url = (id: number, taille: number | 'original', jeton?: string) => `/img/${id}/${taille}${jeton ? `?j=${jeton}` : ''}`

/** Largeur réelle d'une version : le plus grand côté est limité à la taille. */
const largeur = (p: PhotoVue, t: number) => Math.round(t * Math.min(1, p.l / p.h))

export function Img({ p, sizes, jeton, priorite, className, style, decor }: { p: PhotoVue; sizes: string; jeton?: string; priorite?: boolean; className?: string; style?: CSSProperties; decor?: boolean }) {
  return (
    <img
      src={url(p.id, 1280, jeton)}
      srcSet={[640, 1280, 2048].map((t) => `${url(p.id, t, jeton)} ${largeur(p, t)}w`).join(', ')}
      sizes={sizes} width={p.l} height={p.h} alt={decor ? '' : p.alt} className={className}
      loading={priorite ? 'eager' : 'lazy'} fetchPriority={priorite ? 'high' : undefined} decoding="async" draggable={false}
      style={{ backgroundColor: p.teinte, ...style }}
    />
  )
}

'use client'
import { useEffect } from 'react'

/** En local seulement : Safari réutilise d'anciennes feuilles de style après une modification du site. On les redemande. */
export function StylesFrais() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development' || !/^((?!chrome|chromium|android).)*safari/i.test(navigator.userAgent)) return
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href^="/_next/"]').forEach((l) => {
      l.href = `${l.getAttribute('href')!.split('?')[0]}?t=${Date.now()}`
    })
  }, [])
  return null
}

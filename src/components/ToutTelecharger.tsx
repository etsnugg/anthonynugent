'use client'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { url } from './Img'

export function ToutTelecharger({ ids, jeton, nom }: { ids: number[]; jeton: string; nom: string }) {
  const t = useTranslations('prive')
  const [n, setN] = useState<number | null>(null)
  const [erreur, setErreur] = useState(false)
  const lancer = async () => {
    setErreur(false); setN(0)
    try {
      const { downloadZip } = await import('client-zip')
      async function* fichiers() {
        for (const [i, id] of ids.entries()) {
          const r = await fetch(url(id, 'original', jeton))
          if (!r.ok || !r.body) throw new Error(String(r.status))
          const m = /filename\*=UTF-8''([^;]+)/.exec(r.headers.get('Content-Disposition') || '')
          setN(i + 1)
          yield { name: `${String(i + 1).padStart(3, '0')} - ${m ? decodeURIComponent(m[1]) : `${id}.jpg`}`, input: r }
        }
      }
      const blob = await downloadZip(fichiers()).blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob); a.download = `${nom}.zip`; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
    } catch { setErreur(true) }
    setN(null)
  }
  return (
    <div>
      <button type="button" className="bouton or" disabled={n !== null} onClick={lancer}>{n === null ? t('tout') : t('preparation', { n, total: ids.length })}</button>
      {erreur && <p role="alert">{t('erreur')}</p>}
    </div>
  )
}

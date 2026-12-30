'use client'
import { useState } from 'react'

// FAQ en conversation, d'après 21st.dev/@anshuman008/components/faq-chat-accordion.
export function FaqConversation({ liste, aide }: { liste: { id: number; q: string; r: string }[]; aide: string }) {
  const [ouverte, setOuverte] = useState<number | null>(liste[0]?.id ?? null)
  return (
    <section className="faq">
      <p className="faq-aide">{aide}</p>
      {liste.map((x) => {
        const oui = x.id === ouverte
        return (
          <div key={x.id} className={`echange${oui ? ' ouvert' : ''}`}>
            <h2>
              <button type="button" id={`q-${x.id}`} aria-expanded={oui} aria-controls={`r-${x.id}`} onClick={() => setOuverte(oui ? null : x.id)}>
                <span className="bulle">{x.q}</span><span className="signe" aria-hidden="true" />
              </button>
            </h2>
            <div className="reponse" id={`r-${x.id}`} role="region" aria-labelledby={`q-${x.id}`} inert={!oui}>
              <div><p>{x.r}</p></div>
            </div>
          </div>
        )
      })}
    </section>
  )
}

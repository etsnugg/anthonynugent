// Réfraction des boutons « liquid glass », d'après 21st.dev/@designali-in/components/liquid-glass-button.
// Un seul filtre par page, appelé par site.css (backdrop-filter: url(#verre)).
export function FiltreVerre() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="verre" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="1" seed="1" result="bruit" />
        <feGaussianBlur in="bruit" stdDeviation="2" result="relief" />
        <feDisplacementMap in="SourceGraphic" in2="relief" scale="70" xChannelSelector="R" yChannelSelector="B" result="deforme" />
        <feGaussianBlur in="deforme" stdDeviation="4" />
      </filter>
    </svg>
  )
}

import localFont from 'next/font/local'

export const rubik = localFont({ src: '../fonts/Rubik.woff2', weight: '300 900', display: 'swap', variable: '--police' })
/** Réservée au faire-part des forfaits mariage. */
export const cormorant = localFont({ src: [{ path: '../fonts/Cormorant-500.woff2', weight: '500', style: 'normal' }, { path: '../fonts/Cormorant-500-italique.woff2', weight: '500', style: 'italic' }], display: 'swap', preload: false, variable: '--police-fairepart' })

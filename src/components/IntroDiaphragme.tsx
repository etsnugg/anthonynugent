'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from 'react'

// Logo et diaphragme modélisés en 3D (Blender), rendus image par image en path tracing (Cycles).
// Chaque vidéo contient l'image en haut et sa transparence en bas : WebGL les réunit, le site apparaît dans l'ouverture.
const ENVOL = 1.75 // seconde où le logo part vers l'objectif
const ATTENTE = 3500 // au-delà, on n'attend plus la vidéo

const SOMMETS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'
const PIXELS = 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float a=clamp((texture2D(t,vec2(v.x,.501+v.y*.498)).r-.02)*1.04,0.,1.);gl_FragColor=vec4(min(texture2D(t,vec2(v.x,v.y*.498)).rgb,vec3(a)),a);}'

function peintre(toile: HTMLCanvasElement) {
  const gl = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, PIXELS]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  return (video: HTMLVideoElement) => {
    const l = video.videoWidth, h = video.videoHeight / 2
    if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; gl.viewport(0, 0, l, h) }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

/** 3,3 s, une fois par visite, accélérée au premier geste. */
export function IntroDiaphragme() {
  const cadre = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const racine = document.documentElement
    const el = cadre.current
    if (racine.dataset.intro !== '1' || !el) return
    const toile = el.querySelector('canvas')!, fixe = el.querySelector('img')!
    const format = innerWidth / innerHeight < 0.8 ? 'telephone' : 'ordinateur'
    const arret = new AbortController()
    const video = document.createElement('video')
    let fini = false, lancee = false, image = 0, adresse = ''
    const minuteries: number[] = []
    const apres = (f: () => void, ms: number) => minuteries.push(window.setTimeout(f, ms))

    const terminer = () => { if (!fini) { fini = true; delete racine.dataset.intro } }
    const fondre = () => { el.style.opacity = '0'; apres(terminer, 500) }
    // Mouvement réduit, vidéo trop lente ou refusée : logo fixe, puis fondu.
    const secours = () => {
      if (fini || lancee) return
      lancee = true
      arret.abort()
      fixe.onload = () => { fixe.hidden = false; apres(fondre, 900) }
      fixe.onerror = fondre
      fixe.src = `/intro/fixe-${format}.webp`
    }
    const passer = () => {
      if (!lancee) return secours()
      if (video.currentTime < ENVOL) video.currentTime = ENVOL
      video.playbackRate = 1.5
    }
    const jouer = async () => {
      const peindre = peintre(toile)
      if (!peindre) return secours()
      const rep = await fetch(`/intro/intro-${format}.mp4`, { signal: arret.signal })
      if (!rep.ok) return secours()
      adresse = URL.createObjectURL(await rep.blob())
      if (fini || lancee) return
      video.muted = true; video.playsInline = true; video.preload = 'auto'; video.src = adresse
      video.onended = terminer
      await video.play()
      if (lancee) return video.pause()
      lancee = true
      const boucle = () => {
        if (fini) return
        if (video.readyState >= 2) { peindre(video); el.style.background = 'none' }
        image = requestAnimationFrame(boucle)
      }
      boucle()
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) secours()
    else { jouer().catch(() => { if (!arret.signal.aborted) secours() }); apres(secours, ATTENTE) }

    const gestes = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
    gestes.forEach((g) => addEventListener(g, passer, { once: true, passive: true }))
    return () => {
      fini = true
      arret.abort(); video.pause(); video.removeAttribute('src'); if (adresse) URL.revokeObjectURL(adresse)
      cancelAnimationFrame(image); minuteries.forEach(clearTimeout)
      gestes.forEach((g) => removeEventListener(g, passer))
    }
  }, [])

  return (
    <div ref={cadre} className="intro" aria-hidden="true">
      <canvas />
      <img alt="" hidden />
    </div>
  )
}

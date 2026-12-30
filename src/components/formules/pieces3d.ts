import * as THREE from 'three'

// Trois pièces en relief (bronze, argent, or) frappées du sigle GG.
const METAUX = [
  { face: '#96522f', bord: '#b87048', sigle: '#eab493' },
  { face: '#8e95a3', bord: '#bcc1cb', sigle: '#e9ebef' },
  { face: '#e0a11c', bord: '#f0bd3e', sigle: '#ffe9a6' },
]
type Point = [number, number]
const G1: Point[] = [[130, 23], [24, 23], [5, 42], [5, 137], [24, 155], [133, 155], [133, 78], [73, 78], [73, 103], [107, 103], [107, 128], [37, 128], [37, 51], [130, 51]]
const G2: Point[] = [[164, 4], [298, 4], [316, 22], [316, 134], [298, 153], [155, 153], [155, 68], [227, 68], [227, 97], [187, 97], [187, 122], [282, 122], [282, 37], [164, 37]]

function sigle() {
  const e = 1.12 / 311
  const formes = [G1, G2].map((g) => new THREE.Shape(g.map(([x, y]) => new THREE.Vector2((x - 160.5) * e, (79.5 - y) * e))))
  return new THREE.ExtrudeGeometry(formes, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.012, bevelSegments: 3 })
}

/** Petit studio de lumière : c'est lui qui se reflète dans le métal. */
function studio(rendu: THREE.WebGLRenderer) {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ color: '#b3aa98', side: THREE.BackSide })))
  const panneau = (l: number, h: number, force: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(force, force * 0.98, force * 0.92), side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  panneau(7, 3, 9, -3, 7, 5); panneau(2, 9, 7, 8, 1, 3); panneau(2, 8, 4, -8, 0, 4); panneau(9, 2, 1.5, 0, -7, 5); panneau(9, 9, 2, 3, 2, 10); panneau(8, 9, 2.2, -7, 1, 8)
  const p = new THREE.PMREMGenerator(rendu)
  const t = p.fromScene(s, 0.03)
  p.dispose()
  s.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose() } })
  return t
}

export type Pieces = { choisir: (i: number, sens?: number) => void; tourner: () => void; pointer: (x: number, y: number) => void; detruire: () => void }

export function creerPieces(toile: HTMLCanvasElement, depart: number, reduit: boolean): Pieces {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true })
  rendu.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene()
  const env = studio(rendu)
  scene.environment = env.texture
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40)
  cam.position.z = 7.2

  const profil = [[0, 0.055], [0.8, 0.055], [0.815, 0.06], [0.84, 0.105], [0.855, 0.112], [0.94, 0.112], [0.965, 0.106], [0.995, 0.075], [1, 0.06]]
  const tranche = new THREE.LatheGeometry([...profil, ...profil.map(([x, y]) => [x, -y]).reverse()].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 128).rotateX(Math.PI / 2)
  const disque = new THREE.CircleGeometry(0.8, 96).translate(0, 0, 0.057)
  const filet = new THREE.TorusGeometry(0.735, 0.009, 8, 96).translate(0, 0, 0.058)
  const relief = sigle().translate(0, 0, 0.06)
  const jetables: { dispose: () => void }[] = [tranche, disque, filet, relief, env]

  const pieces = METAUX.map((m, i) => {
    const mat = (color: string, roughness: number) => { const x = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }); jetables.push(x); return x }
    const [bord, face, haut] = [mat(m.bord, 0.2), mat(m.face, 0.42), mat(m.sigle, 0.24)]
    const g = new THREE.Group()
    g.add(new THREE.Mesh(tranche, bord))
    for (const dos of [0, Math.PI]) {
      const cote = new THREE.Group()
      cote.rotation.y = dos
      cote.add(new THREE.Mesh(disque, face), new THREE.Mesh(filet, bord), new THREE.Mesh(relief, haut))
      g.add(cote)
    }
    scene.add(g)
    return { g, x: 0, z: 0, e: 1, rang: 0, tour: 0, tourVise: 0, i }
  })

  let actif = depart, ecart = 2, visible = false, image = 0, avant = 0, px = 0, py = 0, ix = 0, iy = 0, premier = true
  const cible = (p: (typeof pieces)[number]) => {
    const rang = ((p.i - actif + 4) % 3) - 1
    return { rang, x: rang * ecart, z: rang ? -1.2 : 0, e: rang ? 0.7 : 1 }
  }
  const dessiner = (t: number) => {
    image = 0
    const dt = Math.min(0.05, (t - avant) / 1000 || 0.016)
    avant = t
    const k = reduit || premier ? 1 : 1 - Math.exp(-dt * 6.5)
    premier = false
    ix += (px - ix) * Math.min(1, dt * 7); iy += (py - iy) * Math.min(1, dt * 7)
    for (const p of pieces) {
      const c = cible(p)
      // Une pièce qui change de côté passe derrière les autres.
      const derriere = Math.abs(c.x - p.x) > ecart * 1.2 ? -2.6 : 0
      p.x += (c.x - p.x) * k; p.z += (c.z + derriere - p.z) * k; p.e += (c.e - p.e) * k
      p.tour += (p.tourVise - p.tour) * (reduit ? 1 : 1 - Math.exp(-dt * 3.6))
      const centre = c.rang === 0 ? 1 : 0
      const s = reduit ? 0 : t / 1000
      p.g.position.set(p.x, reduit ? 0 : Math.sin(s * 1.1 + p.i * 2) * 0.035, p.z)
      p.g.scale.setScalar(p.e)
      p.g.rotation.set(-0.06 + centre * iy * 0.38, p.tour + (centre ? -0.36 + Math.sin(s * 0.7) * 0.14 + ix * 0.6 : -c.rang * 0.3), 0.04)
    }
    rendu.render(scene, cam)
    if (visible && !reduit && !document.hidden) demander()
  }
  const demander = () => { image ||= requestAnimationFrame(dessiner) }
  const taille = () => {
    const { clientWidth: l, clientHeight: h } = toile
    if (!l || !h) return
    rendu.setPixelRatio(Math.min(devicePixelRatio, 2))
    rendu.setSize(l, h, false)
    cam.aspect = l / h
    cam.updateProjectionMatrix()
    const demi = Math.tan(THREE.MathUtils.degToRad(12)) * 8.4 * cam.aspect
    ecart = Math.min(2.25, Math.max(1.35, demi - 0.86))
    demander()
  }
  const ro = new ResizeObserver(taille); ro.observe(toile)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) demander() }); io.observe(toile)
  const reveil = () => demander()
  document.addEventListener('visibilitychange', reveil)

  return {
    choisir(i, sens = 1) { if (i === actif) return; actif = i; pieces[i].tourVise += Math.PI * 2 * sens; demander() },
    tourner() { pieces[actif].tourVise += Math.PI * 2; demander() },
    pointer(x, y) { px = x; py = y; demander() },
    detruire() {
      cancelAnimationFrame(image); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', reveil)
      jetables.forEach((j) => j.dispose()); rendu.dispose()
    },
  }
}

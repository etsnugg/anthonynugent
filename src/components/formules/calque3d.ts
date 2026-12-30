import * as THREE from 'three'

// Feuille de calque qui se soulève par le bord droit et s'enroule vers la gauche.
export type Impression = { surtitre: string; nom: string; prix: string; mention?: string; invite: string; police: string; texte: string }
const ANGLE = 0.16
const DUREE = 1500

const SOMMET = /* glsl */ `
uniform vec2 taille; uniform float pli; uniform float rayon; uniform vec2 dir;
varying vec2 vUv; varying vec3 vN; varying float vS;
void main() {
  vUv = uv;
  vec2 p = position.xy * taille;
  float s = dot(p, dir), reste = s - pli, z = 0.0, s2 = s;
  vec3 n = vec3(0., 0., 1.);
  if (reste > 0.0) {
    float a = min(reste / rayon, 3.14159265);
    s2 = pli + rayon * sin(a) - max(reste - 3.14159265 * rayon, 0.0);
    z = rayon * (1.0 - cos(a));
    n = vec3(-dir * sin(a), cos(a));
  }
  p += dir * (s2 - s);
  vN = n; vS = reste;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, z, 1.0);
}`
const FEUILLE = /* glsl */ `
uniform sampler2D encre; uniform float fondu;
varying vec2 vUv; varying vec3 vN; varying float vS;
void main() {
  vec4 t = texture2D(encre, vUv);
  vec3 papier = vec3(.973, .949, .894);
  vec3 n = normalize(gl_FrontFacing ? vN : -vN);
  float l = .84 + .16 * clamp(dot(n, normalize(vec3(.45, .5, .85))) * 1.25, 0., 1.15);
  l = mix(1., l, smoothstep(0., 12., vS));
  vec3 c = gl_FrontFacing ? mix(papier, t.rgb, t.a) : mix(papier * .985, t.rgb, t.a * .22);
  float a = gl_FrontFacing ? mix(.945, 1., t.a) : .965;
  gl_FragColor = vec4(c * l, a * fondu);
}`
const OMBRE = /* glsl */ `
uniform float pli; uniform float rayon; uniform vec2 dir; uniform vec2 taille; uniform float fondu;
varying vec2 vUv;
void main() {
  float d = dot((vUv - .5) * taille, dir) - pli;
  float a = d > 0. ? .34 * exp(-d / (rayon * 1.5)) * smoothstep(0., rayon * .3, d) : 0.;
  gl_FragColor = vec4(.14, .11, .06, a * fondu);
}`

function imprimer(l: number, h: number, i: Impression) {
  const e = 2, c = document.createElement('canvas')
  c.width = l * e; c.height = h * e
  const x = c.getContext('2d')!
  x.scale(e, e); x.textAlign = 'center'; x.textBaseline = 'middle'
  const m = Math.min(h / 2 - 20, 300)
  const ligne = (texte: string, y: number, police: string, couleur: string, espace = 0) => { x.font = police; x.fillStyle = couleur; x.letterSpacing = `${espace}px`; x.fillText(texte, l / 2 + espace / 2, y) }
  ligne(i.surtitre.toUpperCase(), m - 74, `500 13px ${i.texte}`, '#6b6353', 3)
  ligne(i.nom, m, `italic 500 ${Math.min(76, l * 0.165)}px ${i.police}`, '#5d533c')
  x.fillStyle = '#b98a1b'; x.fillRect(l / 2 - 32, m + 56, 64, 1.5)
  ligne(i.prix, m + 92, `500 23px ${i.texte}`, '#5d533c')
  if (i.mention) ligne(i.mention.toUpperCase(), m + 130, `600 13px ${i.texte}`, '#8a640c', 2)
  ligne(i.invite, m + 196, `500 15px ${i.texte}`, '#6b6353')
  const trait = x.measureText(i.invite).width
  x.fillStyle = '#b98a1b'; x.fillRect((l - trait) / 2, m + 210, trait, 2)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

export type Calque = { poser: (i: Impression) => void; soulever: (i?: Impression) => void; survoler: (oui: boolean) => void; mesurer: () => void; detruire: () => void }

/** `toile` déborde de la carte : la feuille sort du cadre en se retirant. */
export function creerCalque(toile: HTMLCanvasElement, carte: HTMLElement, depart: Impression): Calque {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 9000)
  const u = {
    taille: { value: new THREE.Vector2(1, 1) }, pli: { value: 0 }, rayon: { value: 40 }, fondu: { value: 1 },
    dir: { value: new THREE.Vector2(Math.cos(ANGLE), Math.sin(ANGLE)) }, encre: { value: null as THREE.Texture | null },
  }
  const geo = new THREE.PlaneGeometry(1, 1, 120, 24)
  // Triangles rangés de gauche à droite : la partie enroulée se dessine par-dessus la partie à plat.
  const idx = Array.from(geo.index!.array), pos = geo.attributes.position
  const faces = Array.from({ length: idx.length / 3 }, (_, k) => idx.slice(k * 3, k * 3 + 3))
  const gauche = (f: number[]) => Math.min(...f.map((v) => pos.getX(v)))
  geo.setIndex(faces.map((f) => ({ f, x: gauche(f) })).sort((a, b) => a.x - b.x).flatMap((o) => o.f))
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: SOMMET, fragmentShader: FEUILLE, transparent: true, side: THREE.DoubleSide, forceSinglePass: true })
  const matO = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'uniform vec2 taille; varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * taille, 0., 1.); }', fragmentShader: OMBRE, transparent: true, depthTest: false, depthWrite: false })
  const plan = new THREE.PlaneGeometry(1, 1)
  const feuille = new THREE.Mesh(geo, mat), ombre = new THREE.Mesh(plan, matO)
  feuille.frustumCulled = ombre.frustumCulled = false
  ombre.renderOrder = 0; feuille.renderOrder = 1
  scene.add(ombre, feuille)

  let l = 0, h = 0, image = 0, dernier = depart, etat: 'pose' | 'part' | 'parti' = 'pose', debut = 0, coin = 0, coinVise = 0
  const max = () => (l / 2) * Math.cos(ANGLE) + (h / 2) * Math.sin(ANGLE)
  const demander = () => { image ||= requestAnimationFrame(tracer) }
  function tracer(t: number) {
    image = 0
    const plein = max() + 1
    if (etat === 'part') {
      debut ||= t
      const a = Math.min(1, (t - debut) / DUREE)
      const doux = a < 0.5 ? 4 * a * a * a : 1 - (-2 * a + 2) ** 3 / 2
      const de = plein - coin * u.rayon.value
      u.pli.value = de + (-l * 0.95 - de) * doux
      u.fondu.value = 1 - THREE.MathUtils.smoothstep(a, 0.6, 0.92)
      if (a >= 1) { etat = 'parti'; toile.style.visibility = 'hidden'; return }
      demander()
    } else if (etat === 'pose') {
      coin += (coinVise - coin) * 0.14
      u.pli.value = plein - coin * u.rayon.value
      if (Math.abs(coinVise - coin) > 0.004) demander()
    } else return
    rendu.render(scene, cam)
  }
  const dessinerEncre = () => { u.encre.value?.dispose(); u.encre.value = imprimer(l, h, dernier) }
  const mesurer = () => {
    const c = carte.getBoundingClientRect(), z = toile.getBoundingClientRect()
    if (!c.width || !z.width) return
    const change = Math.abs(c.width - l) > 0.5 || Math.abs(c.height - h) > 0.5
    l = c.width; h = c.height
    rendu.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    rendu.setSize(z.width, z.height, false)
    cam.aspect = z.width / z.height
    cam.position.z = z.height / 2 / Math.tan(THREE.MathUtils.degToRad(15))
    cam.updateProjectionMatrix()
    const x = c.left + l / 2 - (z.left + z.width / 2), y = -(c.top + h / 2 - (z.top + z.height / 2))
    feuille.position.set(x, y, 0); ombre.position.set(x, y, 0)
    u.taille.value.set(l, h); u.rayon.value = l * 0.085
    if (change) dessinerEncre()
    demander()
  }
  const montrer = (i?: Impression) => { if (i) dernier = i; toile.style.visibility = 'visible'; u.fondu.value = 1; debut = 0 }
  toile.style.visibility = 'visible'
  mesurer()
  const ro = new ResizeObserver(mesurer); ro.observe(carte)
  return {
    mesurer,
    poser(i) { montrer(i); etat = 'pose'; coin = coinVise = 0; dessinerEncre(); demander() },
    soulever(i) { montrer(i); if (i) { coin = 0; mesurer(); dessinerEncre() } etat = 'part'; demander() },
    survoler(oui) { coinVise = oui ? 1.5 : 0; if (etat === 'pose') demander() },
    detruire() { cancelAnimationFrame(image); ro.disconnect(); u.encre.value?.dispose(); geo.dispose(); plan.dispose(); mat.dispose(); matO.dispose(); rendu.dispose() },
  }
}

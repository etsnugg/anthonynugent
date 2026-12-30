/**
 * Remplit une base vide avec les photos des dossiers « PHOTOS VITRINE » et « PROJET ».
 * Usage : npm run contenu -- "/chemin/vers/SITE WEB"   (par défaut : le dossier parent du site)
 */
import forfaitsMariage from '../contenu/forfaits-mariage.json'
import 'dotenv/config'
import fs from 'fs'
import path from 'path'

process.env.SANS_CORBEILLE = '1'
const { getPayload } = await import('payload')
const config = (await import('../payload.config')).default

const racine = path.resolve(process.argv[2] || '..')
const payload = await getPayload({ config })
if ((await payload.count({ collection: 'albums' })).totalDocs) {
  console.log('La base contient déjà des albums : rien n’a été modifié.')
  process.exit(0)
}

type Ph = [fichier: string, alt: string, altEn: string, extra?: Record<string, unknown>]
type Al = { titre: string; titreEn: string; univers: string; dossier: string; date?: string; lieu?: string; vitrine?: boolean; prive?: boolean; photos: Ph[] }

const albums: Al[] = [
  {
    titre: 'À table', titreEn: 'At the table', univers: 'culinaire', dossier: 'PHOTOS VITRINE/Culinaire', date: '2026-08-24', vitrine: true,
    photos: [
      ['POZEIDON 210826 CS-54.JPG', 'Poisson rôti, légumes et herbes fraîches sur une assiette en grès', 'Roasted fish with vegetables and fresh herbs on a stoneware plate'],
      ['POZEIDON 210826 CS-97.JPG', 'Table en bois garnie de plats et de cocktails, vue de dessus', 'Wooden table covered with dishes and cocktails, seen from above'],
      ['POZEIDON 210826 CS-34.JPG', 'Cocktail brun fumé, décoré de feuilles et de badiane', 'Smoked brown cocktail topped with leaves and star anise'],
      ['POZEIDON 240826-30.JPG', 'Thon mi-cuit au poivre et légumes croquants', 'Seared peppered tuna with crunchy vegetables', { repere: 'plat' }],
      ['POZEIDON 240826-59.JPG', 'Dessert au chocolat et éclats croustillants, vu de dessus', 'Chocolate dessert with crunchy bits, seen from above'],
      ['POZEIDON 240826-63.JPG', 'Gâteau aux fraises et coulis rouge sur une table dressée', 'Strawberry cake with red coulis on a laid table'],
    ],
  },
  {
    titre: 'Séjour à La Réunion', titreEn: 'A stay in Reunion Island', univers: 'hotellerie-tourisme', dossier: 'PHOTOS VITRINE/Hotellerie Luxe Tourisme', date: '2026-04-02', lieu: 'La Réunion', vitrine: true,
    photos: [
      ['MAGMA EVENT 020426-192.jpg', 'Hélicoptère jaune au décollage face à l’océan', 'Yellow helicopter taking off in front of the ocean', { repere: 'activite', legende: 'Survol en hélicoptère', legendeEn: 'Helicopter flight' }],
      ['MAGMA EVENT 010426-138.jpg', 'Chambre d’hôtel avec grand lit et tête de lit en bois', 'Hotel bedroom with a large bed and wooden headboard', { repere: 'piece', legende: 'La chambre', legendeEn: 'Bedroom' }],
      ['MAGMA EVENT 010426-116.jpg', 'Bureau et escalier en bois dans une suite d’hôtel', 'Desk and wooden staircase in a hotel suite', { repere: 'piece', legende: 'Le salon', legendeEn: 'Living room' }],
      ['MAGMA EVENT 010426-193.jpg', 'Vin rouge servi à table près d’une assiette dressée', 'Red wine poured at the table next to a plated dish', { repere: 'piece', legende: 'La table', legendeEn: 'Restaurant' }],
      ['MAGMA EVENT 010426-083.jpg', 'Femme dans un jardin de bambous, lumière du matin', 'Woman in a bamboo garden, morning light', { repere: 'activite', legende: 'Instant au jardin', legendeEn: 'Time in the garden' }],
      ['MAGMA EVENT 020426-053.jpg', 'Voiture de sport noire sur une route bordée de végétation', 'Black sports car on a road lined with greenery', { repere: 'activite', legende: 'Balade en voiture de sport', legendeEn: 'Sports car drive' }],
    ],
  },
  {
    titre: 'Visages d’entreprises', titreEn: 'Faces of business', univers: 'corporate', dossier: 'PHOTOS VITRINE/Corporate', date: '2026-12-19', vitrine: true,
    photos: [
      ['MANEO ST GILLES 280825-107.jpg', 'Homme au micro, souriant, un verre à la main', 'Smiling man holding a microphone and a glass', { legende: 'Prise de parole' }],
      ['IOP JPO 181126-18.JPG', 'Femme souriante lors d’une journée portes ouvertes', 'Smiling woman at an open day', { legende: 'Portes ouvertes' }],
      ['LEVIS 191226-20.JPG', 'Femme préparant un sac en toile dans une boutique', 'Woman preparing a canvas bag in a shop', { legende: 'En boutique' }],
      ['KGP 121226-62.JPG', 'Homme en chemise bleue et bretelles jaunes, en extérieur', 'Man in a blue shirt and yellow braces, outdoors', { legende: 'Sur le terrain' }],
      ['KOYTCHA 050226-12.jpg', 'Grand bâtiment en construction et sa grue', 'Large building under construction with its crane', { legende: 'Suivi de chantier' }],
    ],
  },
  {
    titre: 'Une soirée à La Réunion', titreEn: 'A night out in Reunion Island', univers: 'events', dossier: 'PHOTOS VITRINE/Events', date: '2026-12-06', vitrine: true,
    photos: [
      ['DINA PP 170526-068.jpg', 'Femme aux cheveux courts et lunettes dorées, au soleil couchant', 'Woman with short hair and golden glasses at sunset', { heure: '17 h', legende: 'Les invités arrivent' }],
      ['FDLM 21062026-097.jpg', 'Batteur en t-shirt vert sous les lumières colorées', 'Drummer in a green t-shirt under coloured lights', { heure: '19 h', legende: 'La musique commence' }],
      ['OSF5 061226-85.JPG', 'Chanteuse au micro violet, bras levé', 'Singer with a purple microphone, arm raised', { heure: '21 h', legende: 'La salle chante' }],
      ['HOLA SUNDAY 120726-20.jpg', 'Femme souriante aux lunettes orange, faisant le signe de la paix', 'Smiling woman in orange glasses making a peace sign', { heure: '22 h', legende: 'Les sourires restent' }],
      ['GRAND BOUCAN 26-129.jpg', 'Artiste face à une foule nombreuse, la nuit', 'Performer facing a large crowd at night', { heure: '23 h', legende: 'Le grand final', repere: 'foule' }],
    ],
  },
  {
    titre: 'Sur scène', titreEn: 'On stage', univers: 'concerts-festivals', dossier: 'PHOTOS VITRINE/Concerts Festivals', date: '2026-12-14', vitrine: true,
    photos: [
      ['JUSTE SHANI-15.JPG', 'Juste Shani sur scène, lumières roses et bleues', 'Juste Shani on stage in pink and blue light'],
      ['MOSIMANN-17.JPG', 'Mosimann aux platines, faisceaux bleus et rouges', 'Mosimann at the decks, blue and red beams'],
      ['NAIKA-16.JPG', 'Naïka sur scène, en tenue verte', 'Naïka on stage in a green outfit'],
      ['TOTI TEAT STGILLES 180326-108.jpg', 'Toti au micro sous trois projecteurs', 'Toti at the microphone under three spotlights'],
      ['DASKILL 141226-12.JPG', 'Daskill aux platines, lumière rouge', 'Daskill at the decks in red light'],
      ['TAIRO-2.JPG', 'Taïro sur scène face au public', 'Taïro on stage facing the crowd'],
      ['FLORILEGES 131025-079.jpg', 'Chanteur assis pointant l’objectif, aux Florilèges', 'Seated singer pointing at the lens, at the Florilèges festival'],
    ],
  },
  {
    titre: 'Le grand jour', titreEn: 'The big day', univers: 'mariage-portrait', dossier: 'PHOTOS VITRINE/Mariage', date: '2026-06-13', vitrine: true,
    photos: [
      ['RR 1105 RELIGIEUX-467.jpg', 'Mariés en tenue indienne, front contre front', 'Bride and groom in Indian dress, forehead to forehead', { legende: 'La cérémonie', legendeEn: 'The ceremony' }],
      ['LMTAMOUL070626-360.JPG', 'Jeune femme en sari bleu, souriante, pendant une cérémonie tamoule', 'Smiling young woman in a blue sari during a Tamil ceremony', { legende: 'Les proches', legendeEn: 'Family and friends' }],
      ['L&M 130626-105.JPG', 'Mariés enlacés sous un grand arbre', 'Newlyweds embracing under a large tree', { legende: 'Tous les deux', legendeEn: 'Just the two of you' }],
      ['L&M 130626-213.JPG', 'Mariée sur une jetée, en noir et blanc', 'Bride on a pier, black and white', { legende: 'Le portrait', legendeEn: 'The portrait' }],
      ['RR 1605 CIVIL-120.jpg', 'Mariés dans un rayon de soleil couchant', 'Newlyweds in a ray of setting sun', { legende: 'Le coucher du soleil', legendeEn: 'Sunset' }],
      ['RR 1605 CIVIL-153.jpg', 'Mariés de dos devant un feu d’artifice', 'Newlyweds from behind watching fireworks', { legende: 'La nuit', legendeEn: 'The night' }],
    ],
  },
  {
    titre: 'En mouvement', titreEn: 'In motion', univers: 'sport-bien-etre', dossier: 'PHOTOS VITRINE/Sport et Bien être', date: '2026-10-25', vitrine: true,
    photos: [
      ['JAMAIQUE 251026-93.JPG', 'Deux motos en virage sur un circuit', 'Two motorbikes cornering on a track'],
      ['SMB PICKS 091026-58.JPG', 'Joueur de basket en dribble face à un défenseur', 'Basketball player dribbling past a defender'],
      ['SMB PICKS 091026-138.JPG', 'Tir en suspension pendant un match de basket', 'Jump shot during a basketball game'],
      ['JULIEN GR 141026-65.JPG', 'Traileur accroupi, lunettes et chaussures orange', 'Trail runner crouching, sunglasses and orange shoes'],
      ['MCF 010526-179.jpg', 'Voiture rouge décapotable devant une palmeraie', 'Red convertible in front of a palm grove'],
    ],
  },
  {
    titre: 'Tables éphémères', titreEn: 'Pop-up tables', univers: 'culinaire', dossier: 'PROJET', date: '2026-12-07', lieu: 'La Réunion',
    photos: [
      ['CRD 071226-98.JPG', 'Longue table dressée, bougies et légumes en décor', 'Long table laid with candles and vegetables'],
      ['CRD 071226-221.JPG', 'Le chef Romain Durand cuisine au feu de bois, la nuit', 'Chef Romain Durand cooking over a wood fire at night'],
      ['CRD 071226-229.JPG', 'Viandes grillées et sauce au-dessus des flammes', 'Grilled meat and sauce over the flames'],
      ['CRD 071226-13.JPG', 'Camion du chef Romain Durand, service traiteur', 'Chef Romain Durand catering van'],
    ],
  },
  {
    titre: 'Exemple de livraison privée', titreEn: 'Private delivery example', univers: 'culinaire', dossier: 'PHOTOS VITRINE/Culinaire', date: '2026-08-21', prive: true,
    photos: [
      ['POZEIDON 210826 CS-97.JPG', 'Table en bois garnie de plats et de cocktails', 'Wooden table covered with dishes and cocktails'],
      ['POZEIDON 210826 CS-34.JPG', 'Cocktail fumé', 'Smoked cocktail'],
      ['POZEIDON 240826-63.JPG', 'Gâteau aux fraises', 'Strawberry cake'],
    ],
  },
]

const refs: Record<string, number> = {}
for (const a of albums) {
  // macOS peut écrire les accents en deux caractères : on compare sous forme normalisée.
  const dossier = a.dossier.split('/').reduce((d, n) => path.join(d, fs.readdirSync(d).find((x) => x.normalize('NFC') === n.normalize('NFC')) || n), racine)
  const album = await payload.create({
    collection: 'albums',
    data: {
      titre: a.titre, titreEn: a.titreEn, univers: a.univers as never, date: a.date, lieu: a.lieu, vitrine: a.vitrine,
      visibilite: a.prive ? 'prive' : 'public', telechargement: true, telechargementAlbum: a.prive,
    } as never,
  })
  for (const [ordre, [fichier, alt, altEn, extra]] of a.photos.entries()) {
    const data = fs.readFileSync(path.join(dossier, fichier))
    const p = await payload.create({
      collection: 'photos',
      data: { album: album.id, ordre, alt, altEn, ...extra } as never,
      file: { data, name: fichier, mimetype: 'image/jpeg', size: data.length },
    })
    if (!a.prive) refs[fichier] = p.id
    console.log(`${a.titre} : ${fichier}`)
  }
  if (a.titre === 'Tables éphémères') refs.album = album.id
}

await payload.create({
  collection: 'projets',
  data: {
    titre: 'Tables éphémères', client: 'Chef Romain Durand', date: '2026-12-07', univers: 'culinaire', publie: true,
    phrase: 'Une grande tablée chez un producteur, un feu, et une soirée à raconter en images.',
    couverture: refs['CRD 071226-98.JPG'], album: refs.album,
    chapitres: [
      { titre: 'La demande', texte: 'Le chef Romain Durand reçoit ses invités directement chez un producteur, autour des produits de l’exploitation. Il lui faut des images qui racontent le lieu autant que l’assiette.', photos: [refs['CRD 071226-13.JPG']] },
      { titre: 'La soirée', texte: 'Visite, apéritif, animation œnologie, préparation au feu, puis la grande tablée. Je me déplace avec le service, sans l’interrompre.', photos: [refs['CRD 071226-221.JPG'], refs['CRD 071226-229.JPG']] },
      { titre: 'Les images', texte: 'Du plan large au détail d’assiette, à la seule lumière du feu et des bougies.', photos: [refs['CRD 071226-98.JPG']] },
    ],
  },
})

const f = (texte: string, texteEn: string) => ({ texte, texteEn })
const galerie = f('Galerie en ligne', 'Online gallery')
for (const [ordre, d] of [
  { cle: 'demi-journee', nom: 'Demi-journée', nomEn: 'Half day', pourQui: 'Événement court, restaurant, portraits', pourQuiEn: 'Short events, restaurants, portraits', prix: 490, unite: 'seance', contenu: [f('Jusqu’à 3 h sur place', 'Up to 3 hours on site'), f('1 réel', '1 short video'), galerie] },
  { cle: 'journee', nom: 'Journée', nomEn: 'Full day', pourQui: 'Salon, entreprise, hôtel', pourQuiEn: 'Trade shows, companies, hotels', prix: 790, unite: 'seance', contenu: [f('Jusqu’à 6 h sur place', 'Up to 6 hours on site'), f('2 réels', '2 short videos'), galerie] },
  { cle: 'abonnement', nom: 'Abonnement mensuel', nomEn: 'Monthly plan', pourQui: 'Restaurants, hôtels, salles de sport', pourQuiEn: 'Restaurants, hotels, gyms', prix: 650, unite: 'mois', contenu: [f('2 séances par mois', '2 sessions a month'), f('1 réel par séance', '1 short video per session')] },
  ...forfaitsMariage,
].entries()) await payload.create({ collection: 'formules', data: { ...d, ordre } as never })

for (const [ordre, [question, reponse, questionEn, reponseEn]] of [
  ['Quand reçoit-on les photos ?', 'En une semaine environ pour un reportage. Si vous devez communiquer vite, une livraison en moins de 24 heures est possible en option. Pour un mariage, comptez un à deux mois.', 'When will I get the photos?', 'In about a week for most coverage. If you need to publish fast, delivery within 24 hours is available as an option. For a wedding, allow one to two months.'],
  ['Comment sont livrées les images ?', 'Dans une galerie en ligne, ouverte par un lien. Chaque photo se télécharge en pleine qualité, sans créer de compte.', 'How are the images delivered?', 'In an online gallery opened with a link. Each photo can be downloaded in full quality, with no account needed.'],
  ['Les déplacements sont-ils compris ?', 'Ils sont chiffrés selon le secteur et indiqués à part dans le devis.', 'Is travel included?', 'Travel is priced by area and shown separately in the quote.'],
  ['Quels sont mes droits d’usage sur les photos ?', 'L’usage prévu (site, réseaux, impression, publicité) est écrit dans le devis. Un nouvel usage commercial demande un nouvel accord.', 'What usage rights do I get?', 'The planned use (website, social media, print, advertising) is written in the quote. Any new commercial use needs a new agreement.'],
  ['Faut-il verser un acompte ?', 'Les modalités de règlement, dont l’acompte éventuel, sont précisées dans le devis.', 'Is a deposit required?', 'Payment terms, including any deposit, are set out in the quote.'],
  ['Et s’il pleut le jour de la séance ?', 'On en parle avant : on prévoit un repli à l’abri ou une autre date selon le projet.', 'What if it rains?', 'We discuss it beforehand and plan a covered location or another date, depending on the project.'],
].entries()) await payload.create({ collection: 'faq', data: { question, reponse, questionEn, reponseEn, ordre } })

await payload.updateGlobal({ slug: 'reglages', data: { delaiReponse: '48 heures', delaiReponseEn: '48 hours', instagram: 'etsnugg.corp' } })
console.log('Contenu de départ prêt.')
process.exit(0)

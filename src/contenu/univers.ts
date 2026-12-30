import type { CleUnivers } from '@/lib/univers'

type Texte = { titre: string; phrase: string; seo: string; description: string; duree: string; livrables: string; delai: string }
const delai = 'Une semaine environ, ou moins de 24 heures en option'

export const TEXTES: Record<CleUnivers, { fr: Texte; en?: Texte }> = {
  culinaire: { fr: {
    titre: 'Culinaire', phrase: 'Un plat vit quelques secondes à son meilleur. Je suis chef : je les connais.',
    seo: 'Photographe culinaire à La Réunion', description: 'Photos de plats, de cocktails, de chefs et de salles pour les restaurants de La Réunion, par un photographe qui est aussi chef.',
    duree: 'Demi-journée jusqu’à 3 h, ou journée jusqu’à 6 h', livrables: 'Plats, bar, gestes du chef et salle, dans une galerie en ligne en pleine qualité, avec un ou deux réels', delai } },
  'hotellerie-tourisme': { fr: {
    titre: 'Hôtellerie et tourisme', phrase: 'Donner envie de réserver, avant même de lire le prix.',
    seo: 'Photographe hôtel, villa et tourisme à La Réunion', description: 'Photographe pour hôtels, villas et activités touristiques à La Réunion : chambres, piscines, services et expériences.',
    duree: 'Demi-journée jusqu’à 3 h, ou journée jusqu’à 6 h', livrables: 'Chambres, services, extérieurs et activités, prêts pour votre site, vos réseaux et la réservation', delai },
    en: { titre: 'Hospitality and travel', phrase: 'Make guests want to book before they read the price.',
      seo: 'Reunion Island hotel and travel photographer', description: 'Hotel, villa and travel photographer in Reunion Island: rooms, pools, services and experiences.',
      duree: 'Half day up to 3 hours, or full day up to 6 hours', livrables: 'Rooms, services, outdoors and experiences, ready for your website, social media and booking pages', delai: 'About one week, or under 24 hours as an option' } },
  corporate: { fr: {
    titre: 'Corporate', phrase: 'Vos équipes sont votre meilleure image. Montrons-les au travail.',
    seo: 'Photographe corporate et entreprise à La Réunion', description: 'Portraits d’équipes, dirigeants, locaux et métiers : photographe d’entreprise à La Réunion.',
    duree: 'Demi-journée jusqu’à 3 h, ou journée jusqu’à 6 h', livrables: 'Portraits, reportage dans vos locaux et métiers, dans une galerie en ligne en pleine qualité', delai } },
  events: { fr: {
    titre: 'Events', phrase: 'De la première poignée de main à la dernière chanson.',
    seo: 'Photographe événementiel à La Réunion', description: 'Salons, lancements et soirées d’entreprise : photographe et réels pour vos événements à La Réunion.',
    duree: 'Demi-journée jusqu’à 3 h, ou journée jusqu’à 6 h', livrables: 'Reportage photo complet, un ou deux réels, galerie à partager à vos invités', delai } },
  'concerts-festivals': { fr: {
    titre: 'Concerts et festivals', phrase: 'Il fait noir, tout bouge, et l’image doit partir ce soir.',
    seo: 'Photographe de concert et festival à La Réunion', description: 'Photographe de concerts et festivals à La Réunion : artistes, public, lumières et coulisses.',
    duree: 'Selon la programmation, à préciser dans le devis', livrables: 'Artistes sur scène, public, lumières et coulisses, en galerie ou en sélection prête à publier', delai: 'Pendant l’événement en option, sinon une semaine environ' } },
  'mariage-portrait': { fr: {
    titre: 'Mariage et portrait', phrase: 'Vous vivez la journée. Je m’occupe de ce qu’il en restera.',
    seo: 'Photographe de mariage à La Réunion', description: 'Photographe de mariage et de portrait à La Réunion : cérémonies civiles et religieuses, couple, famille.',
    duree: 'Selon le déroulé de votre journée', livrables: 'Reportage photo et galerie en pleine qualité, à partager à tous vos invités', delai: 'Un à deux mois pour un mariage' },
    en: { titre: 'Weddings and portraits', phrase: 'You live the day. I take care of what remains.',
      seo: 'Reunion Island wedding photographer', description: 'Wedding and portrait photographer in Reunion Island: civil and religious ceremonies, couples and families.',
      duree: 'Based on the schedule of your day', livrables: 'Photo coverage and a full-quality gallery to share with all your guests', delai: 'One to two months for a wedding' } },
  'sport-bien-etre': { fr: {
    titre: 'Sport et bien-être', phrase: 'L’effort, le geste, et la fraction de seconde où tout bascule.',
    seo: 'Photographe sport et salle de sport à La Réunion', description: 'Photographe de sport et bien-être à La Réunion : salles, équipements, coachs et compétitions.',
    duree: 'À la séance, ou deux séances par mois en abonnement', livrables: 'Salles, équipements, coachs et action, avec un réel par séance en abonnement', delai } },
}

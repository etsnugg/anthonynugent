import { reglages } from '@/lib/donnees'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string }> }
export const generateMetadata = async ({ params }: P) => { const { locale } = await params; return meta(locale, '/confidentialite', locale === 'en' ? 'Privacy' : 'Confidentialité', 'Utilisation des données du formulaire de devis.') }
export default async function Confidentialite({ params }: P) {
  const { locale } = await params
  const r = await reglages()
  const mail = r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : <mark>{locale === 'en' ? 'email to be completed' : 'e-mail à compléter dans l’espace admin'}</mark>
  return locale === 'en' ? (
    <article className="legal"><h1>Privacy</h1>
      <h2>Who collects your data</h2><p>Anthony Nugent EI (Etsnugg Corp), only through the quote form.</p>
      <h2>Why</h2><p>To reply to you, prepare your quote and follow up on it. Your data is never sold or used for advertising.</p>
      <h2>How long</h2><p>Up to three years after our last contact if the request does not lead to a booking. Accounting documents are kept for the period required by law.</p>
      <h2>Your rights</h2><p>You can ask to see, correct or delete your data by writing to {mail}. You can also contact the CNIL, the French data protection authority.</p>
      <h2>Cookies</h2><p>This site uses no advertising or tracking cookies. Your favourite photos and language choice stay in your browser.</p></article>
  ) : (
    <article className="legal"><h1>Confidentialité</h1>
      <h2>Qui collecte vos données</h2><p>Anthony Nugent EI (Etsnugg Corp), uniquement par le formulaire de devis.</p>
      <h2>Pourquoi</h2><p>Pour vous répondre, établir votre devis et en assurer le suivi. Vos données ne sont ni vendues ni utilisées pour de la publicité.</p>
      <h2>Combien de temps</h2><p>Trois ans au plus après notre dernier échange si la demande n’aboutit pas. Les pièces comptables sont conservées pendant la durée prévue par la loi.</p>
      <h2>Vos droits</h2><p>Vous pouvez demander à consulter, corriger ou supprimer vos données en écrivant à {mail}. Vous pouvez aussi saisir la CNIL.</p>
      <h2>Cookies</h2><p>Ce site n’utilise aucun cookie publicitaire ni de suivi. Vos coups de cœur et votre langue restent dans votre navigateur.</p></article>
  )
}

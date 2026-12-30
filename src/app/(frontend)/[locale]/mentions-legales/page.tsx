import { reglages } from '@/lib/donnees'
import { meta } from '@/lib/seo'

type P = { params: Promise<{ locale: string }> }
export const generateMetadata = async ({ params }: P) => { const { locale } = await params; return meta(locale, '/mentions-legales', locale === 'en' ? 'Legal notice' : 'Mentions légales', 'Éditeur et hébergeur du site Etsnugg Corp.') }
export default async function Mentions({ params }: P) {
  const { locale } = await params
  const en = locale === 'en', r = await reglages()
  const l = (v?: string | null) => v || <mark>{en ? 'To be completed' : 'À compléter dans l’espace admin'}</mark>
  return (
    <article className="legal">
      <h1>{en ? 'Legal notice' : 'Mentions légales'}</h1>
      <h2>{en ? 'Publisher' : 'Éditeur du site'}</h2>
      <dl>
        <dt>{en ? 'Name' : 'Nom'}</dt><dd>Anthony Nugent EI – Etsnugg Corp</dd>
        <dt>{en ? 'Address' : 'Adresse'}</dt><dd>{l(r.adresse)}</dd><dt>E-mail</dt><dd>{l(r.email)}</dd><dt>{en ? 'Phone' : 'Téléphone'}</dt><dd>{l(r.telephone)}</dd>
        <dt>SIRET</dt><dd>{l(r.siret)}</dd><dt>{en ? 'VAT' : 'TVA'}</dt><dd>{l(r.tva)}</dd>
        <dt>{en ? 'Publication director' : 'Responsable de la publication'}</dt><dd>Anthony Nugent</dd>
      </dl>
      <h2>{en ? 'Hosting' : 'Hébergement'}</h2><p>{l(r.hebergeur)}</p>
      <h2>{en ? 'Photographs' : 'Photographies'}</h2>
      <p>{en ? 'All photographs are the work of Anthony Nugent and protected by copyright. Commercial use requires written agreement. If you appear in a photo and want it removed, write to the address above.' : 'Toutes les photographies sont l’œuvre d’Anthony Nugent et protégées par le droit d’auteur. Tout usage commercial demande un accord écrit. Si vous apparaissez sur une photo et souhaitez son retrait, écrivez à l’adresse ci-dessus.'}</p>
    </article>
  )
}

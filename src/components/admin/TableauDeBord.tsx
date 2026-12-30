/* eslint-disable @next/next/no-img-element */
import type { AdminViewServerProps } from 'payload'
import { nomUnivers } from '../../lib/univers'
import './tableau.css'

const STATUTS = { nouvelle: 'Nouvelle', envoye: 'Devis envoyé', acceptee: 'Acceptée', perdue: 'Perdue' } as const
const court = (d?: string | null) => (d && !Number.isNaN(Date.parse(d)) ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Indian/Reunion' }) : d || '')
const pluriel = (n: number, un: string, des: string) => `${n} ${n > 1 ? des : un}`

/** Accueil de l'espace admin : les demandes à traiter, les derniers albums et ce qu'il reste à compléter. */
export async function TableauDeBord({ payload, user }: Pick<AdminViewServerProps, 'payload'> & { user?: { nom?: string | null } | null }) {
  const [demandes, nouvelles, albums, publics, reglages] = await Promise.all([
    payload.find({ collection: 'devis', sort: '-createdAt', limit: 5, depth: 0 }),
    payload.count({ collection: 'devis', where: { statut: { equals: 'nouvelle' } } }),
    payload.find({ collection: 'albums', sort: '-createdAt', limit: 6, depth: 0 }),
    payload.find({ collection: 'albums', where: { visibilite: { equals: 'public' } }, pagination: false, depth: 0, select: { titre: true, date: true } }),
    payload.findGlobal({ slug: 'reglages', depth: 0 }),
  ])
  const vignettes = await Promise.all(albums.docs.map(async (a) => {
    const photos = await payload.find({ collection: 'photos', where: { album: { equals: a.id } }, sort: ['ordre', 'id'], limit: 1, depth: 0 })
    const couverture = typeof a.couverture === 'object' ? a.couverture?.id : a.couverture
    return { a, nombre: photos.totalDocs, image: couverture || photos.docs[0]?.id }
  }))

  const manques = ([['telephone', 'Téléphone'], ['email', 'E-mail de contact, qui reçoit les demandes de devis'], ['adresse', 'Adresse professionnelle'], ['siret', 'SIRET'], ['tva', 'Mention de TVA'], ['hebergeur', 'Hébergeur']] as const).filter(([c]) => !reglages[c]).map(([, nom]) => nom)
  const sansDate = publics.docs.filter((a) => !a.date)

  return (
    <div className="tableau">
      <header className="tableau-tete">
        <div>
          <h1>Bonjour{user?.nom ? ` ${user.nom.split(' ')[0]}` : ''}</h1>
          <p>{nouvelles.totalDocs ? `${pluriel(nouvelles.totalDocs, 'nouvelle demande de devis', 'nouvelles demandes de devis')} à traiter.` : 'Aucune nouvelle demande de devis.'}</p>
        </div>
        <nav aria-label="Raccourcis">
          <a className="principal" href="/admin/collections/albums/create">Créer un album</a>
          <a href="/admin/collections/formules">Modifier les tarifs</a>
          <a href="/" target="_blank" rel="noreferrer">Voir le site</a>
        </nav>
      </header>

      <div className="tableau-colonnes">
        <section aria-labelledby="tb-demandes">
          <div className="tableau-titre"><h2 id="tb-demandes">Demandes de devis</h2>{demandes.totalDocs > 0 && <a href="/admin/collections/devis">Tout voir</a>}</div>
          {demandes.docs.length ? (
            <ul className="tableau-demandes">
              {demandes.docs.map((d) => (
                <li key={d.id}>
                  <a href={`/admin/collections/devis/${d.id}`}>
                    <strong>{d.nom}</strong>
                    <span>{[nomUnivers(d.univers, 'fr'), d.commune, d.dateSouhaitee ? court(d.dateSouhaitee) : 'date à fixer'].filter(Boolean).join(', ')}</span>
                  </a>
                  <span className={`etat ${d.statut}`}>{STATUTS[d.statut]}</span>
                </li>
              ))}
            </ul>
          ) : <p className="tableau-vide">Les demandes envoyées depuis le site arriveront ici.</p>}
        </section>

        <section aria-labelledby="tb-completer">
          <div className="tableau-titre"><h2 id="tb-completer">À compléter</h2></div>
          {manques.length || sansDate.length ? (
            <ul className="tableau-manques">
              {manques.map((m) => <li key={m}><a href="/admin/globals/reglages">{m}</a></li>)}
              {sansDate.map((a) => <li key={a.id}><a href={`/admin/collections/albums/${a.id}`}>Date de l’événement : {a.titre}</a></li>)}
            </ul>
          ) : <p className="tableau-vide">Tout est rempli.</p>}
        </section>
      </div>

      <section aria-labelledby="tb-albums">
        <div className="tableau-titre"><h2 id="tb-albums">Derniers albums</h2><a href="/admin/collections/albums">Tout voir</a></div>
        {vignettes.length ? (
          <ul className="tableau-albums">
            {vignettes.map(({ a, nombre, image }) => (
              <li key={a.id}>
                <a href={`/admin/collections/albums/${a.id}`}>
                  {image ? <img src={`/img/${image}/640`} alt="" loading="lazy" /> : <span className="sans-image">Ajouter des photos</span>}
                  <strong>{a.titre}</strong>
                  <span>{a.date ? court(a.date) : 'Sans date'}, {nombre ? pluriel(nombre, 'photo', 'photos') : 'aucune photo'}</span>
                  <span className={`etat ${a.visibilite}`}>{a.visibilite === 'public' ? 'Public' : 'Privé'}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : <p className="tableau-vide">Crée ton premier album pour commencer.</p>}
      </section>
      <h2 className="tableau-suite">Toutes les rubriques</h2>
    </div>
  )
}

import { notFound, redirect } from 'next/navigation'
import { Grille } from '@/components/Grille'
import { ToutTelecharger } from '@/components/ToutTelecharger'
import { base, dateLongue, photosDe } from '@/lib/donnees'
import { memeJeton } from '@/lib/jeton'
import fr from '@/messages/fr.json'

export default async function AlbumPrive({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params
  if (!/^[\w-]{32,64}$/.test(jeton)) notFound()
  const { docs: [album] } = await (await base()).find({ collection: 'albums', depth: 0, limit: 1, where: { jeton: { equals: jeton } } })
  if (!album || !memeJeton(jeton, album.jeton)) notFound()
  if (album.visibilite === 'public') redirect(`/galerie/${album.slug}`)
  const photos = await photosDe(album, 'fr')
  return (
    <div className="page-galerie">
      <header className="tete"><h1>{album.titre}</h1><p>{[album.lieu, dateLongue(album.date, 'fr')].filter(Boolean).join(', ')}</p>{album.description && <p className="tete-description">{album.description}</p>}<p>{fr.prive.mention}</p>
        {album.telechargement && album.telechargementAlbum && photos.length > 0 && <ToutTelecharger ids={photos.map((p) => p.id)} jeton={jeton} nom={album.titre} />}
      </header>
      <Grille photos={photos} jeton={jeton} coeurs={false} telechargement={Boolean(album.telechargement)} />
      <p className="mention">© Anthony Nugent – Etsnugg Corp</p>
    </div>
  )
}

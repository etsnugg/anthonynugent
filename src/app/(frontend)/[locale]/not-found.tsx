import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
export default function Introuvable() {
  const t = useTranslations('introuvable')
  return <div className="tete"><h1>{t('titre')}</h1><p>{t('texte')}</p><Link href="/" className="bouton">{t('accueil')}</Link></div>
}

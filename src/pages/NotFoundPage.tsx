import { Link } from 'react-router'
import { Column, Rule } from '../components/layout/Frame'
import { buttonStyles } from '../components/ui/buttonStyles'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLanguage } from '../i18n'

export function NotFoundPage() {
  const { t } = useLanguage()
  usePageTitle(t.notFound.title)

  return (
    <>
      <Column className="px-3 py-16">
        <h1 className="text-[1.75rem] font-semibold tracking-tight text-ink">{t.notFound.title}</h1>
        <p className="pt-2 pb-6 text-[15px] text-muted">{t.notFound.description}</p>
        <Link to="/" className={buttonStyles()}>
          {t.notFound.home}
        </Link>
      </Column>
      <Rule />
    </>
  )
}

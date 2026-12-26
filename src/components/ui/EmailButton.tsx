import { profile } from '../../data/profile'
import { useCopyEmail } from '../../hooks/useCopyEmail'
import { useLanguage } from '../../i18n'
import { ButtonLink } from './Button'
import { CheckIcon, MailIcon } from './icons'

/** Opens the visitor's email app and copies the address, since many computers have no app set up. */
export function EmailButton() {
  const { t } = useLanguage()
  const { copied, copy } = useCopyEmail()

  return (
    <ButtonLink href={`mailto:${profile.email}`} variant="secondary" title={profile.email} onClick={() => void copy()}>
      {copied ? <CheckIcon /> : <MailIcon />}
      <span role="status">{copied ? t.menu.emailCopied : t.hero.email}</span>
    </ButtonLink>
  )
}

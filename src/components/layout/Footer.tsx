import { useLocation } from 'react-router'
import { profile } from '../../data/profile'
import { useCopyEmail } from '../../hooks/useCopyEmail'
import { useLanguage } from '../../i18n'
import { lake } from '../../lib/scenes'
import { DitherCanvas } from '../scene/DitherCanvas'
import { CheckIcon, GitHubIcon, LinkedInIcon, MailIcon } from '../ui/icons'
import { Column, Rule } from './Frame'

const links = [
  { label: 'GitHub', href: profile.links.github, icon: GitHubIcon },
  { label: 'LinkedIn', href: profile.links.linkedin, icon: LinkedInIcon },
]

const ICON_LINK = 'rounded-md p-2 text-faint transition-colors hover:text-ink'

export function Footer() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const { copied, copy } = useCopyEmail()
  const emailLabel = copied ? t.menu.emailCopied : 'Email'

  return (
    <footer>
      {/* The home page already ends with a scene of its own. */}
      {pathname !== '/' && (
        <>
          <Column className="p-3">
            <DitherCanvas scene={lake} animated className="h-28 text-accent" />
          </Column>
          <Rule />
        </>
      )}
      <Column className="flex items-center justify-between p-3">
        <p className="text-xs text-faint">
          © {new Date().getFullYear()} {profile.name}
          <span lang="la" className="block">
            Soli Deo Gloria
          </span>
        </p>
        <div className="-mr-2 flex">
          {links.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              title={label}
              target="_blank"
              rel="noopener noreferrer"
              className={ICON_LINK}
            >
              <Icon />
            </a>
          ))}
          <a
            href={`mailto:${profile.email}`}
            aria-label={emailLabel}
            title={emailLabel}
            onClick={() => void copy()}
            className={ICON_LINK}
          >
            {copied ? <CheckIcon /> : <MailIcon />}
          </a>
        </div>
      </Column>
    </footer>
  )
}

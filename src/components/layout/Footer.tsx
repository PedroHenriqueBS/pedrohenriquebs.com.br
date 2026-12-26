import { profile } from '../../data/profile'
import { lake } from '../../lib/scenes'
import { DitherCanvas } from '../scene/DitherCanvas'
import { GitHubIcon, LinkedInIcon, MailIcon } from '../ui/icons'
import { Column, Rule } from './Frame'

const links = [
  { label: 'GitHub', href: profile.links.github, icon: GitHubIcon },
  { label: 'LinkedIn', href: profile.links.linkedin, icon: LinkedInIcon },
  { label: 'Email', href: `mailto:${profile.email}`, icon: MailIcon },
]

export function Footer() {
  return (
    <footer>
      <Column className="p-3">
        <DitherCanvas scene={lake} animated className="h-28 text-accent" />
      </Column>
      <Rule />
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
              {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
              className="rounded-md p-2 text-faint transition-colors hover:text-ink"
            >
              <Icon />
            </a>
          ))}
        </div>
      </Column>
    </footer>
  )
}

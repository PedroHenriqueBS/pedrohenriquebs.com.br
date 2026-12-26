import avatar from '../../assets/avatar.webp'
import { profile, whatsappUrl } from '../../data/profile'
import { useLanguage } from '../../i18n'
import { Build, BuildText } from '../crew/Build'
import { Column, Rule } from '../layout/Frame'
import { GravataiScene } from '../scene/GravataiScene'
import { ButtonLink } from '../ui/Button'
import { GitHubIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from '../ui/icons'
import { ResumeButton } from '../ui/ResumeButton'
import { Contributions } from './Contributions'

export function Hero() {
  const { t } = useLanguage()
  return (
    <>
      <Column className="p-3">
        <Build>
          <GravataiScene />
        </Build>
      </Column>
      <Rule />
      <Column className="flex items-end gap-3.5 p-3">
        <Build className="shrink-0">
          <img
            src={avatar}
            alt=""
            width={88}
            height={88}
            className="size-[88px] rounded-xl border border-edge object-cover"
          />
        </Build>
        <div className="pb-1">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink">
            <BuildText>{profile.name}</BuildText>
          </h1>
          <p className="text-sm text-muted">
            <BuildText>{profile.role}</BuildText>
          </p>
        </div>
      </Column>
      <Rule />
      <Column className="p-3">
        <div className="flex max-w-[62ch] flex-col gap-3 text-[15px] leading-relaxed">
          {t.hero.bio.map((paragraph) => (
            <p key={paragraph}>
              <BuildText>{paragraph}</BuildText>
            </p>
          ))}
        </div>
        <Build className="mt-5 mb-6 flex flex-wrap gap-2">
          <ButtonLink href={whatsappUrl(t.contact.whatsappMessage)}>
            <WhatsAppIcon />
            {t.hero.whatsapp}
          </ButtonLink>
          <ResumeButton />
          <ButtonLink href={`mailto:${profile.email}`} variant="secondary">
            <MailIcon />
            {t.hero.email}
          </ButtonLink>
          <ButtonLink href={profile.links.github} variant="secondary" aria-label="GitHub" title="GitHub" className="w-9 px-0!">
            <GitHubIcon />
          </ButtonLink>
          <ButtonLink href={profile.links.linkedin} variant="secondary" aria-label="LinkedIn" title="LinkedIn" className="w-9 px-0!">
            <LinkedInIcon />
          </ButtonLink>
        </Build>
        <Build>
          <Contributions />
        </Build>
      </Column>
      <Rule />
    </>
  )
}

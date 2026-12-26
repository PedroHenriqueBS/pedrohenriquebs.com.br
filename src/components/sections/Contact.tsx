import { whatsappUrl } from '../../data/profile'
import { useLanguage } from '../../i18n'
import { Build } from '../crew/Build'
import { Column, Rule } from '../layout/Frame'
import { ButtonLink } from '../ui/Button'
import { WhatsAppIcon } from '../ui/icons'

export function Contact() {
  const { t } = useLanguage()
  return (
    <section id="contato">
      <Column className="px-3 py-8">
        <Build className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <div>
            <h2 className="text-xl font-medium tracking-tight text-ink">{t.contact.title}</h2>
            <p className="max-w-[46ch] pt-1.5 text-[15px] leading-relaxed text-muted">{t.contact.description}</p>
          </div>
          <ButtonLink href={whatsappUrl(t.contact.whatsappMessage)} className="shrink-0">
            <WhatsAppIcon />
            {t.hero.whatsapp}
          </ButtonLink>
        </Build>
      </Column>
      <Rule />
    </section>
  )
}

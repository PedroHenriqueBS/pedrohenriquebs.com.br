import { now } from '../../data/now'
import { useLanguage } from '../../i18n'
import { formatDay } from '../../lib/contributions'
import { BuildText } from '../crew/Build'
import { RuledList } from '../layout/Frame'
import { Section } from '../layout/Section'

export function Now() {
  const { t, resolve } = useLanguage()
  const updated = formatDay(`${now.updated}-01`, t.locale, { month: 'short', year: 'numeric' })
  return (
    <Section title={t.now.title} aside={t.now.updated(updated)}>
      <RuledList>
        {now.items.map((item) => (
          <div key={item.label.en} className="flex items-baseline gap-3">
            <BuildText className="w-[76px] shrink-0 text-xs text-faint">{resolve(item.label)}</BuildText>
            <p className="text-[15px] leading-relaxed">
              <BuildText>{resolve(item.text)}</BuildText>
            </p>
          </div>
        ))}
      </RuledList>
    </Section>
  )
}

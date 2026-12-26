import { skills } from '../../data/skills'
import { useLanguage } from '../../i18n'
import { Build } from '../crew/Build'
import { Section } from '../layout/Section'
import { GlyphIcon } from '../ui/icons'

export function Skills() {
  const { t } = useLanguage()
  return (
    <Section title={t.skills.title} aside={String(skills.length)} className="p-3">
      <Build>
        <ul className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li
              key={skill.name}
              className="flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-body"
            >
              <GlyphIcon path={skill.icon} size={14} className="text-muted" />
              {skill.name}
            </li>
          ))}
        </ul>
      </Build>
    </Section>
  )
}

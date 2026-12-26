import { Rule, RuledList } from '../components/layout/Frame'
import { Section } from '../components/layout/Section'
import { Contact } from '../components/sections/Contact'
import { ExperienceItem } from '../components/sections/ExperienceItem'
import { ResumeButton } from '../components/ui/ResumeButton'
import { education } from '../data/education'
import { experiences } from '../data/experience'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLanguage } from '../i18n'

export function ExperiencePage() {
  const { t, resolve } = useLanguage()
  usePageTitle(t.experience.title)

  return (
    <>
      <Section as="h1" title={t.experience.title} aside={t.experience.count(experiences.length)}>
        <RuledList>
          {experiences.map((experience) => (
            <ExperienceItem key={experience.period.en} experience={experience} detailed />
          ))}
        </RuledList>
        <Rule />
        <div className="p-3">
          <ResumeButton />
        </div>
      </Section>
      <Section title={t.education.title}>
        <RuledList>
          {education.map((item) => (
            <div key={item.period} className="flex flex-col gap-x-4 sm:flex-row sm:justify-between">
              <div>
                <h3 className="font-semibold text-ink">{resolve(item.course)}</h3>
                <p className="text-sm text-muted">{item.school}</p>
              </div>
              <div className="flex gap-x-3 text-sm sm:block sm:shrink-0 sm:text-right">
                <p className="text-body tabular-nums">{item.period}</p>
                <p className="text-faint">{item.completed ? t.education.completed : t.education.ongoing}</p>
              </div>
            </div>
          ))}
        </RuledList>
      </Section>
      <Section title={t.about.title} className="p-3">
        <div className="flex max-w-[62ch] flex-col gap-3 text-[15px] leading-relaxed">
          {t.about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>
      <Contact />
    </>
  )
}

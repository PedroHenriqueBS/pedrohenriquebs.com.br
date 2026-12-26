import { Build } from '../components/crew/Build'
import { RuledGrid, RuledList } from '../components/layout/Frame'
import { Section } from '../components/layout/Section'
import { Contact } from '../components/sections/Contact'
import { Dawn } from '../components/sections/Dawn'
import { ExperienceItem } from '../components/sections/ExperienceItem'
import { Hero } from '../components/sections/Hero'
import { Now } from '../components/sections/Now'
import { ProjectCard } from '../components/sections/ProjectCard'
import { Skills } from '../components/sections/Skills'
import { Support } from '../components/sections/Support'
import { TransactionDemo } from '../components/sections/TransactionDemo'
import { experiences } from '../data/experience'
import { projects } from '../data/projects'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLanguage } from '../i18n'

const RECENT_EXPERIENCES = 3

export function HomePage() {
  const { t } = useLanguage()
  usePageTitle()

  return (
    <>
      <Hero />
      <Section id="projetos" title={t.projects.title} aside={t.projects.count(projects.length)} viewAll="/projetos">
        <RuledGrid>
          {projects
            .filter((project) => project.featured)
            .map((project) => (
              <Build key={project.slug}>
                <ProjectCard project={project} />
              </Build>
            ))}
        </RuledGrid>
      </Section>
      <TransactionDemo />
      <Now />
      <Section
        id="experiencia"
        title={t.experience.title}
        aside={t.experience.count(experiences.length)}
        viewAll="/experiencia"
      >
        <RuledList>
          {experiences.slice(0, RECENT_EXPERIENCES).map((experience) => (
            <Build key={experience.period.en}>
              <ExperienceItem experience={experience} />
            </Build>
          ))}
        </RuledList>
      </Section>
      <Skills />
      <Support />
      <Contact />
      <Dawn />
    </>
  )
}

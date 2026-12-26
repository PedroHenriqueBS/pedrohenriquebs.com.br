import { RuledGrid } from '../components/layout/Frame'
import { Section } from '../components/layout/Section'
import { ProjectCard } from '../components/sections/ProjectCard'
import { projects } from '../data/projects'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLanguage } from '../i18n'

export function ProjectsPage() {
  const { t } = useLanguage()
  usePageTitle(t.projects.title)

  return (
    <Section as="h1" title={t.projects.title} aside={t.projects.count(projects.length)}>
      <RuledGrid>
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </RuledGrid>
    </Section>
  )
}

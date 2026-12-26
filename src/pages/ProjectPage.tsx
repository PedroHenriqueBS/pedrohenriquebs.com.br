import { Link, useParams } from 'react-router'
import { Column, Rule, RuledList } from '../components/layout/Frame'
import { Section } from '../components/layout/Section'
import { ProjectCover } from '../components/sections/ProjectCover'
import { ButtonLink } from '../components/ui/Button'
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, GitHubIcon } from '../components/ui/icons'
import { projects, type Project } from '../data/projects'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLanguage } from '../i18n'
import { NotFoundPage } from './NotFoundPage'

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  if (index === -1) return <NotFoundPage />
  return <ProjectDetails project={projects[index]} next={projects[(index + 1) % projects.length]} />
}

function ProjectDetails({ project, next }: { project: Project; next: Project }) {
  const { t, resolve } = useLanguage()
  usePageTitle(project.name)

  return (
    <>
      <Column className="p-1.5">
        <Link
          to="/projetos"
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeftIcon size={14} />
          {t.projects.back}
        </Link>
      </Column>
      <Rule />
      <Column className="p-3">
        <ProjectCover project={project} className="aspect-[16/10]" />
      </Column>
      <Rule />
      <Column className="p-3">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink">{project.name}</h1>
          <span className="text-xs text-faint tabular-nums">{project.year}</span>
        </div>
        <p className="max-w-[62ch] pt-3 text-[15px] leading-relaxed">{resolve(project.overview)}</p>
        <div className="flex flex-wrap gap-2 pt-5 pb-1">
          {project.demo && (
            <ButtonLink href={project.demo}>
              {t.projects.demo}
              <ArrowUpRightIcon />
            </ButtonLink>
          )}
          {project.repos.map((repo) => (
            <ButtonLink key={repo.url} href={repo.url} variant="secondary">
              <GitHubIcon />
              {t.projects.code(repo.label)}
            </ButtonLink>
          ))}
        </div>
      </Column>
      <Rule />
      <Section title={t.projects.highlights}>
        <RuledList>
          {project.highlights.map((highlight) => (
            <p key={highlight.en} className="max-w-[62ch] text-[15px] leading-relaxed">
              {resolve(highlight)}
            </p>
          ))}
        </RuledList>
      </Section>
      <Section title={t.projects.stack} className="p-3">
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li key={item} className="rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-body">
              {item}
            </li>
          ))}
        </ul>
      </Section>
      {project.gallery.length > 0 && (
        <Section title={t.projects.gallery}>
          <RuledList>
            {project.gallery.map((screenshot) => (
              <figure key={screenshot.src}>
                <img
                  src={screenshot.src}
                  alt={`${project.name}: ${resolve(screenshot.caption)}`}
                  loading="lazy"
                  width={1280}
                  height={800}
                  className="h-auto w-full rounded-xl border border-edge"
                />
                <figcaption className="pt-2 text-sm text-muted">{resolve(screenshot.caption)}</figcaption>
              </figure>
            ))}
          </RuledList>
        </Section>
      )}
      <Column className="p-1.5">
        <Link
          to={`/projetos/${next.slug}`}
          className="group flex items-center justify-between gap-4 rounded-lg p-1.5 text-sm font-medium"
        >
          <span className="text-muted">{t.projects.next}</span>
          <span className="flex items-center gap-1.5 text-ink">
            {next.name}
            <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </Column>
      <Rule />
    </>
  )
}

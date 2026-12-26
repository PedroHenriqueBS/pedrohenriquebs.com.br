import { Link } from 'react-router'
import type { Project } from '../../data/projects'
import { useLanguage } from '../../i18n'
import { ArrowRightIcon } from '../ui/icons'
import { ProjectCover } from './ProjectCover'

export function ProjectCard({ project }: { project: Project }) {
  const { t, resolve } = useLanguage()
  return (
    <article className="group relative flex flex-col gap-3">
      <ProjectCover project={project} className="aspect-[16/10]" />
      <div className="flex flex-col gap-1 px-1 pb-1">
        <h3 className="font-medium tracking-tight text-ink">
          <Link to={`/projetos/${project.slug}`} className="after:absolute after:inset-0 after:rounded-xl">
            {project.name}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted">{resolve(project.summary)}</p>
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 pt-1 text-sm font-medium text-faint transition-colors group-hover:text-ink"
        >
          {t.projects.view}
          <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  )
}

import type { Project } from '../../data/projects'
import { useLanguage } from '../../i18n'
import { orderBoard } from '../../lib/scenes'
import { DitherCanvas } from '../scene/DitherCanvas'

export function ProjectCover({ project, className = '' }: { project: Project; className?: string }) {
  const { t } = useLanguage()
  return (
    <div className={`overflow-hidden rounded-xl border border-edge bg-surface ${className}`}>
      {project.cover ? (
        <img src={project.cover} alt={t.projects.screenshotAlt(project.name)} className="size-full object-cover object-top" />
      ) : (
        <DitherCanvas scene={orderBoard} className="size-full text-accent" />
      )}
    </div>
  )
}

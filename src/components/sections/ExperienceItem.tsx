import type { Experience } from '../../data/experience'
import { useLanguage } from '../../i18n'

export function ExperienceItem({ experience, detailed = false }: { experience: Experience; detailed?: boolean }) {
  const { resolve } = useLanguage()
  return (
    <article className="flex gap-3">
      <div
        aria-hidden="true"
        className={`grid size-12 shrink-0 place-items-center rounded-xl border border-edge font-semibold text-muted select-none ${experience.logo ? 'bg-white p-2' : 'bg-surface'}`}
      >
        {experience.logo ? <img src={experience.logo} alt="" className="size-full object-contain" /> : experience.company[0]}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-x-4 sm:flex-row sm:justify-between">
          <div>
            <h3 className="font-semibold text-ink">{resolve(experience.role)}</h3>
            <p className="text-sm text-muted">{experience.company}</p>
          </div>
          <div className="flex gap-x-3 text-sm sm:block sm:shrink-0 sm:text-right">
            <p className="text-body tabular-nums">{resolve(experience.period)}</p>
            <p className="text-faint">{experience.place}</p>
          </div>
        </div>
        {detailed && (
          <p className="max-w-[62ch] pt-2 text-sm leading-relaxed text-muted">{resolve(experience.description)}</p>
        )}
      </div>
    </article>
  )
}

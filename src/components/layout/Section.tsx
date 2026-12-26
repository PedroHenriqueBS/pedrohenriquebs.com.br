import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLanguage } from '../../i18n'
import { Build } from '../crew/Build'
import { ArrowRightIcon } from '../ui/icons'
import { Column, Rule } from './Frame'

interface SectionProps {
  id?: string
  title: string
  aside?: string
  /** Page titles use `h1`; sections inside a page keep the default. */
  as?: 'h1' | 'h2'
  viewAll?: string
  className?: string
  children: ReactNode
}

export function Section({ id, title, aside, as: Heading = 'h2', viewAll, className, children }: SectionProps) {
  const { t } = useLanguage()
  return (
    <section id={id}>
      <Column className="p-3">
        <Build className="flex items-baseline justify-between gap-4">
          <Heading className="text-xl font-medium tracking-tight text-ink">{title}</Heading>
          {aside && <span className="shrink-0 text-xs text-faint tabular-nums">{aside}</span>}
        </Build>
      </Column>
      <Rule />
      <Column className={className}>{children}</Column>
      <Rule />
      {viewAll && (
        <>
          <Column className="flex justify-center p-1">
            <Link
              to={viewAll}
              className="group flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              {t.actions.viewAll}
              <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Column>
          <Rule />
        </>
      )}
    </section>
  )
}

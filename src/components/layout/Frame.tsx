import { Children, type ReactNode } from 'react'

/** Centered column with dashed guides on both sides. */
export function Column({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className="relative mx-auto w-[calc(100%-1rem)] max-w-[690px] sm:w-[calc(100%-4rem)]">
      <span aria-hidden="true" className="guide-y pointer-events-none absolute inset-y-0 left-0 w-px" />
      <span aria-hidden="true" className="guide-y pointer-events-none absolute inset-y-0 right-0 w-px" />
      <div className={className}>{children}</div>
    </div>
  )
}

/** Dashed guide across the whole container. */
export function Rule() {
  return <div aria-hidden="true" className="guide-x h-px w-full" />
}

/** Stacked rows separated by guides. */
export function RuledList({ children }: { children: ReactNode }) {
  return (
    <ul>
      {Children.map(children, (child, index) => (
        <li>
          {index > 0 && <Rule />}
          <div className="p-3">{child}</div>
        </li>
      ))}
    </ul>
  )
}

/** Two columns on larger screens, one on phones, with guides between cells. */
export function RuledGrid({ children }: { children: ReactNode }) {
  return (
    <ul className="grid sm:grid-cols-2">
      {Children.map(children, (child, index) => (
        <li className="relative p-3">
          {index > 0 && (
            <span
              aria-hidden="true"
              className={`guide-x absolute inset-x-0 top-0 h-px ${index === 1 ? 'sm:hidden' : ''}`}
            />
          )}
          {index % 2 === 1 && (
            <span aria-hidden="true" className="guide-y absolute inset-y-0 left-0 hidden w-px sm:block" />
          )}
          {child}
        </li>
      ))}
    </ul>
  )
}

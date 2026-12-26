import { useEffect, useRef, useState, type ReactNode } from 'react'
import { TYPE_EVENT } from '../../lib/crew'

/**
 * Block the crew reveals when it scrolls into view. Without a crew at work it
 * is just a wrapper. Children must be elements, not loose text.
 */
export function Build({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-build="" className={className}>
      {children}
    </div>
  )
}

/** Text the crew types out, letter by letter. */
export function BuildText({ children: text, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [typed, setTyped] = useState(Infinity)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    let request = 0

    const type = (event: Event) => {
      const duration = (event as CustomEvent<number>).detail
      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - start) / duration)
        setTyped(progress < 1 ? Math.floor(progress * text.length) : Infinity)
        if (progress < 1) request = requestAnimationFrame(step)
      }
      setTyped(0)
      request = requestAnimationFrame(step)
    }

    element.addEventListener(TYPE_EVENT, type)
    return () => {
      cancelAnimationFrame(request)
      element.removeEventListener(TYPE_EVENT, type)
    }
  }, [text])

  return (
    <span ref={ref} data-build="" data-build-text={text.length} className={`block ${className}`}>
      <span>
        {text.slice(0, typed)}
        {typed < text.length && (
          <>
            <span aria-hidden="true" className="-mr-0.5 inline-block h-[1em] w-0.5 bg-current align-[-0.12em]" />
            {/* Keeps its space, and stays readable for screen readers. */}
            <span className="opacity-0">{text.slice(typed)}</span>
          </>
        )}
      </span>
    </span>
  )
}

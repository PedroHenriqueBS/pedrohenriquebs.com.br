const base =
  'inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-60'

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-[color-mix(in_oklab,var(--accent)_86%,var(--ink))]',
  secondary: 'border border-edge bg-surface text-ink hover:bg-surface-hover',
} as const

export type ButtonVariant = keyof typeof variants

export function buttonStyles(variant: ButtonVariant = 'primary'): string {
  return `${base} ${variants[variant]}`
}

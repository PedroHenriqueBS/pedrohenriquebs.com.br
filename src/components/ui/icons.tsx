import type { ReactNode } from 'react'
import { siGithub, siWhatsapp } from 'simple-icons'

interface IconProps {
  size?: number
  className?: string
}

export type Icon = (props: IconProps) => ReactNode

/** Solid mark on a 24×24 grid, such as a brand logo. */
export function GlyphIcon({ path, size = 16, className }: IconProps & { path: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

function LineIcon({ size = 16, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const GitHubIcon: Icon = (props) => <GlyphIcon path={siGithub.path} {...props} />
export const WhatsAppIcon: Icon = (props) => <GlyphIcon path={siWhatsapp.path} {...props} />

export const LinkedInIcon: Icon = (props) => (
  <LineIcon {...props}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
  </LineIcon>
)

export const MailIcon: Icon = (props) => (
  <LineIcon {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 8 8 5.5L20 8" />
  </LineIcon>
)

export const SearchIcon: Icon = (props) => (
  <LineIcon {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </LineIcon>
)

export const SunIcon: Icon = (props) => (
  <LineIcon {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v1M12 20v1M3 12h1M20 12h1M5.6 5.6l.7.7M17.7 17.7l.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7" />
  </LineIcon>
)

export const MoonIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </LineIcon>
)

export const LanguageIcon: Icon = (props) => (
  <LineIcon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </LineIcon>
)

export const ArrowRightIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </LineIcon>
)

export const ArrowLeftIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </LineIcon>
)

export const ArrowUpRightIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M7 17 17 7M8 7h9v9" />
  </LineIcon>
)

export const PageIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />
  </LineIcon>
)

export const FolderIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </LineIcon>
)

export const DownloadIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </LineIcon>
)

export const CursorIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="m5 4 14 6-6 2.5L10.5 19z" />
  </LineIcon>
)

export const CopyIcon: Icon = (props) => (
  <LineIcon {...props}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2" />
  </LineIcon>
)

export const CheckIcon: Icon = (props) => (
  <LineIcon {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </LineIcon>
)

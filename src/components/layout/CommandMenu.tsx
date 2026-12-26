import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { profile, whatsappUrl } from '../../data/profile'
import { projects } from '../../data/projects'
import type { CrewPreference } from '../../hooks/useCrewPreference'
import { useResumeDownload } from '../../hooks/useResumeDownload'
import { useLanguage } from '../../i18n'
import { useTheme } from '../../theme'
import {
  CheckIcon,
  CopyIcon,
  CursorIcon,
  DownloadIcon,
  FolderIcon,
  GitHubIcon,
  LanguageIcon,
  LinkedInIcon,
  MoonIcon,
  PageIcon,
  SearchIcon,
  SunIcon,
  WhatsAppIcon,
  type Icon,
} from '../ui/icons'

interface Command {
  id: string
  label: string
  icon: Icon
  /** Extra words that should also match. */
  keywords?: string
  run: () => void
  keepOpen?: boolean
}

/** Lowercase without accents, so "experiencia" finds "Experiência". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

interface CommandMenuProps {
  open: boolean
  onClose: () => void
  crew: CrewPreference
}

export function CommandMenu({ open, onClose, crew }: CommandMenuProps) {
  const { t } = useLanguage()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (open) dialog?.showModal()
    else dialog?.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-label={t.menu.title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="mx-auto mt-[14vh] w-[calc(100%-2rem)] max-w-[520px] overflow-hidden rounded-xl border border-edge bg-bg text-body"
    >
      {open && <CommandList onClose={onClose} crew={crew} />}
    </dialog>
  )
}

function CommandList({ onClose, crew }: Omit<CommandMenuProps, 'open'>) {
  const { t, toggle: toggleLanguage } = useLanguage()
  const { theme, toggle: toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { download: downloadResume } = useResumeDownload()
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      window.location.assign(`mailto:${profile.email}`)
    }
  }

  const groups: { title: string; commands: Command[] }[] = [
    {
      title: t.menu.pages,
      commands: [
        { id: 'home', label: t.nav.home, icon: PageIcon, run: () => void navigate('/') },
        { id: 'projects', label: t.nav.projects, icon: PageIcon, run: () => void navigate('/projetos') },
        {
          id: 'experience',
          label: t.nav.experience,
          icon: PageIcon,
          keywords: `${t.about.title} ${t.education.title}`,
          run: () => void navigate('/experiencia'),
        },
      ],
    },
    {
      title: t.menu.projects,
      commands: projects.map((project) => ({
        id: project.slug,
        label: project.name,
        icon: FolderIcon,
        keywords: project.stack.join(' '),
        run: () => void navigate(`/projetos/${project.slug}`),
      })),
    },
    {
      title: t.menu.actions,
      commands: [
        {
          id: 'whatsapp',
          label: t.hero.whatsapp,
          icon: WhatsAppIcon,
          keywords: t.contact.title,
          run: () => openExternal(whatsappUrl(t.contact.whatsappMessage)),
        },
        { id: 'resume', label: t.resume.download, icon: DownloadIcon, keywords: 'pdf cv', run: downloadResume },
        {
          id: 'copy-email',
          label: copied ? t.menu.emailCopied : t.menu.copyEmail,
          icon: copied ? CheckIcon : CopyIcon,
          run: () => void copyEmail(),
          keepOpen: true,
        },
        { id: 'github', label: 'GitHub', icon: GitHubIcon, run: () => openExternal(profile.links.github) },
        { id: 'linkedin', label: 'LinkedIn', icon: LinkedInIcon, run: () => openExternal(profile.links.linkedin) },
        {
          id: 'theme',
          label: theme === 'dark' ? t.actions.toLight : t.actions.toDark,
          icon: theme === 'dark' ? SunIcon : MoonIcon,
          run: toggleTheme,
          keepOpen: true,
        },
        {
          id: 'language',
          label: t.actions.switchLanguage,
          icon: LanguageIcon,
          run: toggleLanguage,
          keepOpen: true,
        },
        ...(crew.available
          ? [{ id: 'crew', label: crew.enabled ? t.crew.hide : t.crew.show, icon: CursorIcon, run: crew.toggle }]
          : []),
      ],
    },
  ]

  const term = normalize(query.trim())
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      commands: group.commands.filter((command) =>
        normalize(`${command.label} ${command.keywords ?? ''}`).includes(term),
      ),
    }))
    .filter((group) => group.commands.length > 0)
  const visible = visibleGroups.flatMap((group) => group.commands)
  const active = visible[activeIndex]

  const optionId = (command: Command) => `${listId}-${command.id}`

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const execute = (command: Command) => {
    command.run()
    if (!command.keepOpen) onClose()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (visible.length === 0) return
    if (event.key === 'ArrowDown') setActiveIndex((activeIndex + 1) % visible.length)
    else if (event.key === 'ArrowUp') setActiveIndex((activeIndex - 1 + visible.length) % visible.length)
    else if (event.key === 'Enter' && active) execute(active)
    else return
    event.preventDefault()
  }

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-edge px-4 text-faint">
        <SearchIcon className="shrink-0" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={active && optionId(active)}
          aria-label={t.menu.placeholder}
          autoComplete="off"
          spellCheck={false}
          placeholder={t.menu.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
          className="h-12 w-full bg-transparent text-base text-ink outline-none placeholder:text-faint sm:text-sm"
        />
      </div>
      <div ref={listRef} id={listId} role="listbox" aria-label={t.menu.title} className="max-h-[50vh] overflow-y-auto p-2">
        {visibleGroups.map((group) => (
          <div key={group.title} role="group" aria-label={group.title} className="pb-1">
            <div aria-hidden="true" className="px-2 py-1.5 text-xs text-faint">
              {group.title}
            </div>
            {group.commands.map((command) => {
              const selected = command === active
              const { icon: CommandIcon } = command
              return (
                <div
                  key={command.id}
                  id={optionId(command)}
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => setActiveIndex(visible.indexOf(command))}
                  onClick={() => execute(command)}
                  className={`flex items-center gap-2.5 rounded-md px-2 py-2 text-sm ${selected ? 'bg-surface-hover text-ink' : 'text-body'}`}
                >
                  <CommandIcon className="text-faint" />
                  {command.label}
                </div>
              )
            })}
          </div>
        ))}
        {visible.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted">{t.menu.empty}</p>}
      </div>
      <p role="status" className="sr-only">
        {copied ? t.menu.emailCopied : ''}
      </p>
    </>
  )
}

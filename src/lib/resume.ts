import { jsPDF } from 'jspdf'
import { education } from '../data/education'
import { experiences } from '../data/experience'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { resume } from '../data/resume'
import type { Language, Localized } from '../i18n'

const PAGE = { width: 210, height: 297 }
const MARGIN = { x: 18, y: 16 }
const CONTENT_WIDTH = PAGE.width - MARGIN.x * 2
const MM_PER_POINT = 25.4 / 72
const LINE_HEIGHT = 1.35

const INK = '#1a1f1b'
const MUTED = '#525c55'
const ACCENT = '#00663a'

interface TextStyle {
  size?: number
  bold?: boolean
  color?: string
}

/**
 * Builds the résumé as real, selectable text in a single column, with standard
 * section names and fonts, so applicant tracking systems can read it.
 */
export function createResume(lang: Language): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const resolve = (text: Localized) => text[lang]
  let y = MARGIN.y

  const lineHeight = (size: number) => size * MM_PER_POINT * LINE_HEIGHT

  const applyStyle = ({ size = 10, bold = false, color = INK }: TextStyle) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(color)
    return lineHeight(size)
  }

  const ensureSpace = (height: number) => {
    if (y + height <= PAGE.height - MARGIN.y) return
    pdf.addPage()
    y = MARGIN.y
  }

  const paragraph = (text: string, style: TextStyle = {}, indent = 0) => {
    const height = applyStyle(style)
    for (const line of pdf.splitTextToSize(text, CONTENT_WIDTH - indent) as string[]) {
      ensureSpace(height)
      applyStyle(style)
      pdf.text(line, MARGIN.x + indent, y, { baseline: 'top' })
      y += height
    }
  }

  const bullet = (text: string) => {
    ensureSpace(applyStyle({}))
    pdf.text('•', MARGIN.x + 1, y, { baseline: 'top' })
    paragraph(text, {}, 5)
  }

  const section = (title: string) => {
    y += 3.5
    // A title never stays alone at the bottom of a page.
    ensureSpace(20)
    paragraph(title.toUpperCase(), { size: 10.5, bold: true, color: ACCENT })
    pdf.setDrawColor('#b9c4bc').setLineWidth(0.2).line(MARGIN.x, y, PAGE.width - MARGIN.x, y)
    y += 2
  }

  /** Bold title on the left, dates on the right, details underneath. */
  const entry = (title: string, aside: string, { detail, url }: { detail?: string; url?: string } = {}) => {
    const height = applyStyle({ color: MUTED })
    // Keeps the title together with its details and first bullet.
    ensureSpace(detail ? height * 3 : height)
    pdf.text(aside, PAGE.width - MARGIN.x, y, { baseline: 'top', align: 'right' })
    applyStyle({ bold: true })
    pdf.text(title, MARGIN.x, y, { baseline: 'top' })
    if (url) pdf.link(MARGIN.x, y, pdf.getTextWidth(title), height, { url })
    y += height
    if (detail) paragraph(detail, { color: MUTED })
  }

  /** Contact details on one line, separated by bars; addresses are clickable. */
  const contactLine = (items: { text: string; url?: string }[]) => {
    const height = applyStyle({ size: 9.5, color: MUTED })
    let x = MARGIN.x
    items.forEach(({ text, url }, index) => {
      if (index > 0) {
        pdf.text('|', x + 2, y, { baseline: 'top' })
        x += 4 + pdf.getTextWidth('|')
      }
      const width = pdf.getTextWidth(text)
      pdf.text(text, x, y, { baseline: 'top' })
      if (url) pdf.link(x, y, width, height, { url })
      x += width
    })
    y += height
  }

  const { labels } = resume
  pdf.setProperties({
    title: `${profile.fullName} - ${resolve(resume.headline)}`,
    author: profile.fullName,
    subject: resolve(resume.headline),
  })
  pdf.setLanguage(lang === 'pt' ? 'pt-BR' : 'en-US')

  paragraph(profile.fullName, { size: 20, bold: true })
  paragraph(resolve(resume.headline), { size: 12, color: ACCENT })
  y += 1
  contactLine([
    { text: profile.location },
    { text: profile.phone, url: profile.links.whatsapp },
    { text: profile.email, url: `mailto:${profile.email}` },
  ])
  contactLine(
    [profile.links.linkedin, profile.links.github, profile.links.site].map((url) => ({
      text: url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''),
      url,
    })),
  )

  section(resolve(labels.summary))
  paragraph(resolve(resume.summary))

  section(resolve(labels.experience))
  experiences.forEach((experience, index) => {
    if (index > 0) y += 2
    entry(resolve(experience.role), resolve(experience.period), {
      detail: `${experience.company} – ${experience.place}`,
    })
    experience.achievements.forEach((achievement) => bullet(resolve(achievement)))
  })

  section(resolve(labels.projects))
  projects
    .filter((project) => project.featured)
    .forEach((project, index) => {
      if (index > 0) y += 2
      const { url } = project.repos[0]
      entry(`${project.name} – ${url.replace('https://', '')}`, String(project.year), {
        detail: project.stack.join(', '),
        url,
      })
      bullet(resolve(project.summary))
      bullet(resolve(project.highlights[0]))
    })

  section(resolve(labels.skills))
  resume.skills.forEach(({ group, items }) => paragraph(`${resolve(group)}: ${resolve(items)}`))

  section(resolve(labels.education))
  education.forEach((item) => {
    const status = item.completed ? '' : ` (${resolve(labels.ongoing)})`
    entry(`${resolve(item.course)}${status} – ${item.school}`, item.period)
  })

  return pdf
}

export function downloadResume(lang: Language): void {
  createResume(lang).save(resume.fileName[lang])
}

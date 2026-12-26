export const profile = {
  name: 'Pedro Henrique',
  /** Used on the résumé. */
  fullName: 'Pedro Henrique Biscardi Santos',
  role: { pt: 'Engenheiro de Software', en: 'Software Engineer' },
  githubUsername: 'PedroHenriqueBS',
  location: 'Gravataí, RS',
  phone: '+55 51 99842-1305',
  email: 'pedrohenriqueb366@gmail.com',
  links: {
    github: 'https://github.com/PedroHenriqueBS',
    linkedin: 'https://www.linkedin.com/in/pedro-henrique-23418b213/',
    site: 'https://www.pedrohenriquebs.com.br/',
    whatsapp: 'https://wa.me/5551998421305',
  },
  /** Static fallbacks shown until (or if) the GitHub API responds. */
  githubFallback: {
    publicRepos: 13,
    followers: 42,
    memberSince: 2017,
  },
} as const

export function whatsappUrl(message: string): string {
  return `${profile.links.whatsapp}?text=${encodeURIComponent(message)}`
}

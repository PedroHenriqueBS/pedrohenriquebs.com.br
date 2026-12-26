import {
  siAngular,
  siCss,
  siDocker,
  siGit,
  siHtml5,
  siJavascript,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siSequelize,
  siTailwindcss,
  siTypescript,
  siVuedotjs,
} from 'simple-icons'

export interface Skill {
  name: string
  /** SVG path on a 24×24 grid. */
  icon: string
}

export const skills: readonly Skill[] = [
  { name: 'React', icon: siReact.path },
  { name: 'Next.js', icon: siNextdotjs.path },
  { name: 'Vue.js', icon: siVuedotjs.path },
  { name: 'Angular', icon: siAngular.path },
  { name: 'TypeScript', icon: siTypescript.path },
  { name: 'JavaScript', icon: siJavascript.path },
  { name: 'Tailwind CSS', icon: siTailwindcss.path },
  { name: 'HTML5', icon: siHtml5.path },
  { name: 'CSS3', icon: siCss.path },
  { name: 'Node.js', icon: siNodedotjs.path },
  { name: 'NestJS', icon: siNestjs.path },
  { name: 'Prisma', icon: siPrisma.path },
  { name: 'Sequelize', icon: siSequelize.path },
  { name: 'PostgreSQL', icon: siPostgresql.path },
  { name: 'MySQL', icon: siMysql.path },
  { name: 'Docker', icon: siDocker.path },
  { name: 'Git', icon: siGit.path },
]

import type { Localized } from '../i18n'

/** Text that only exists in the PDF; everything else comes from the site's data. */
export const resume = {
  summary: {
    pt: 'Engenheiro de Software com experiência em produtos web de ponta a ponta, da modelagem dos dados à interface. Atuo na Hortti, plataforma que digitaliza o comércio de hortifrúti das Ceasas. Tenho base em infraestrutura de TI e suporte e formação em Análise e Desenvolvimento de Sistemas.',
    en: "Software Engineer experienced in building web products end to end, from data modeling to the interface. I work at Hortti, a platform that digitizes the fresh-produce trade at Brazil's food supply centers. I have a background in IT infrastructure and support and a degree in Systems Analysis and Development.",
  },
  skills: [
    {
      group: { pt: 'Front-end', en: 'Front end' },
      items: {
        pt: 'React, Next.js, Vue.js, Angular, TypeScript, JavaScript, Tailwind CSS, HTML5, CSS3',
        en: 'React, Next.js, Vue.js, Angular, TypeScript, JavaScript, Tailwind CSS, HTML5, CSS3',
      },
    },
    {
      group: { pt: 'Back-end', en: 'Back end' },
      items: {
        pt: 'Node.js, NestJS, Prisma, Sequelize, APIs REST, testes unitários',
        en: 'Node.js, NestJS, Prisma, Sequelize, REST APIs, unit testing',
      },
    },
    {
      group: { pt: 'Dados e DevOps', en: 'Data and DevOps' },
      items: { pt: 'PostgreSQL, MySQL, Docker, Git', en: 'PostgreSQL, MySQL, Docker, Git' },
    },
  ],
  labels: {
    summary: { pt: 'Resumo', en: 'Summary' },
    experience: { pt: 'Experiência profissional', en: 'Work experience' },
    projects: { pt: 'Projetos', en: 'Projects' },
    skills: { pt: 'Competências técnicas', en: 'Technical skills' },
    education: { pt: 'Formação acadêmica', en: 'Education' },
    ongoing: { pt: 'cursando', en: 'ongoing' },
  },
  fileName: { pt: 'Pedro-Henrique-Biscardi-Santos-Curriculo.pdf', en: 'Pedro-Henrique-Biscardi-Santos-Resume.pdf' },
} satisfies {
  summary: Localized
  skills: { group: Localized; items: Localized }[]
  labels: Record<string, Localized>
  fileName: Localized
}

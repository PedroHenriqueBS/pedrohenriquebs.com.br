import type { Localized } from '../i18n'
import horttiLogo from '../assets/hortti.webp'

export interface Experience {
  role: Localized
  company: string
  logo?: string
  period: Localized
  place: string
  current: boolean
  description: Localized
  /** Bullet points for the résumé. */
  achievements: readonly Localized[]
}

export const experiences: readonly Experience[] = [
  {
    role: { pt: 'Desenvolvedor de Software Júnior', en: 'Junior Software Developer' },
    company: 'Hortti',
    logo: horttiLogo,
    period: { pt: 'nov 2025 – presente', en: 'Nov 2025 – present' },
    place: 'Porto Alegre, RS',
    current: true,
    description: {
      pt: 'Desenvolvimento full stack de plataforma web com React, TypeScript, NestJS e PostgreSQL, incluindo testes de unidade e boas práticas de arquitetura.',
      en: 'Full stack development of a web platform with React, TypeScript, NestJS and PostgreSQL, including unit testing and architecture best practices.',
    },
    achievements: [
      {
        pt: 'Desenvolvo funcionalidades de ponta a ponta, da modelagem do banco em PostgreSQL à interface em React e TypeScript.',
        en: 'Build features end to end, from PostgreSQL database modeling to the interface in React and TypeScript.',
      },
      {
        pt: 'Trabalho no back-end com NestJS em uma plataforma que conecta produtores, comerciantes e compradores das Ceasas.',
        en: 'Work on the NestJS back end of a platform that connects growers, merchants and buyers at the Ceasas.',
      },
      {
        pt: 'Escrevo testes de unidade e aplico boas práticas de arquitetura.',
        en: 'Write unit tests and apply architecture best practices.',
      },
    ],
  },
  {
    role: { pt: 'Técnico de TI', en: 'IT Technician' },
    company: 'Raio Som Diagnósticos por Imagem',
    period: { pt: 'mar 2025 – out 2025', en: 'Mar 2025 – Oct 2025' },
    place: 'Gravataí, RS',
    current: false,
    description: {
      pt: 'Suporte à infraestrutura, instalação e configuração de hardware e atendimento aos usuários.',
      en: 'Infrastructure support, hardware installation and configuration, and user support.',
    },
    achievements: [
      {
        pt: 'Suporte à infraestrutura de TI e atendimento aos usuários.',
        en: 'Supported the IT infrastructure and assisted users.',
      },
      {
        pt: 'Instalação e configuração de hardware.',
        en: 'Installed and configured hardware.',
      },
    ],
  },
  {
    role: { pt: 'Desenvolvedor Front-end', en: 'Front-end Developer' },
    company: 'Hapvida SL91',
    period: { pt: 'jun 2024 – dez 2024', en: 'Jun 2024 – Dec 2024' },
    place: 'Salvador, BA',
    current: false,
    description: {
      pt: 'Desenvolvimento e implementação de websites responsivos, garantindo uma experiência otimizada em diferentes dispositivos.',
      en: 'Development and implementation of responsive websites, ensuring an optimized experience across devices.',
    },
    achievements: [
      {
        pt: 'Desenvolvimento e implementação de websites responsivos.',
        en: 'Developed and shipped responsive websites.',
      },
      {
        pt: 'Interfaces otimizadas para diferentes dispositivos.',
        en: 'Optimized interfaces for different devices.',
      },
    ],
  },
  {
    role: { pt: 'Técnico de TI', en: 'IT Technician' },
    company: 'Raio Som Diagnósticos por Imagem',
    period: { pt: 'dez 2022 – jun 2023', en: 'Dec 2022 – Jun 2023' },
    place: 'Gravataí, RS',
    current: false,
    description: {
      pt: 'Auxílio na instalação e configuração de hardware, rotinas do setor de TI e suporte aos usuários.',
      en: 'Assisted with hardware installation and configuration, IT department routines and user support.',
    },
    achievements: [
      {
        pt: 'Instalação e configuração de hardware, rotinas do setor de TI e suporte aos usuários.',
        en: 'Assisted with hardware installation and configuration, IT routines and user support.',
      },
    ],
  },
]

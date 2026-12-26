import type { Localized } from '../i18n'

/** What Pedro is up to. Bump `updated` whenever an item changes. */
export const now: { updated: string; items: readonly { label: Localized; text: Localized }[] } = {
  updated: '2026-12',
  items: [
    {
      label: { pt: 'Trabalhando', en: 'Working' },
      text: {
        pt: 'Funcionalidades de ponta a ponta na Hortti, com React, TypeScript, NestJS e PostgreSQL.',
        en: 'End-to-end features at Hortti, with React, TypeScript, NestJS and PostgreSQL.',
      },
    },
    {
      label: { pt: 'Criando', en: 'Building' },
      text: {
        pt: 'Projetos full stack próprios, como o DevFlix e o FinDev.',
        en: 'Full stack projects of my own, like DevFlix and FinDev.',
      },
    },
    {
      label: { pt: 'Estudando', en: 'Studying' },
      text: {
        pt: 'Bacharelado em Engenharia de Software na UNINTER.',
        en: 'B.Sc. in Software Engineering at UNINTER.',
      },
    },
  ],
}

import type { Localized } from '../i18n'

/** What Pedro is up to. Bump `updated` whenever an item changes. */
export const now: { updated: string; items: readonly { label: Localized; text: Localized }[] } = {
  updated: '2026-12',
  items: [
    {
      label: { pt: 'Trabalhando', en: 'Working' },
      text: {
        pt: 'Em um projeto privado na Hortti, com novos softwares para o agro.',
        en: 'On a private project at Hortti, with new software for agribusiness.',
      },
    },
    {
      label: { pt: 'Criando', en: 'Building' },
      text: {
        pt: 'Novas soluções digitais, da ideia ao produto pronto para uso.',
        en: 'New digital solutions, from the idea to a product ready to use.',
      },
    },
    {
      label: { pt: 'Estudando', en: 'Studying' },
      text: {
        pt: 'Inteligência artificial aplicada à engenharia de software: como funcionam os modelos de linguagem, como criar agentes que usam ferramentas e dados reais e como avaliar se as respostas deles são confiáveis.',
        en: 'Artificial intelligence applied to software engineering: how language models work, how to build agents that use real tools and data, and how to evaluate whether their answers can be trusted.',
      },
    },
  ],
}

export const pt = {
  locale: 'pt-BR',
  nav: {
    label: 'Principal',
    home: 'Início',
    projects: 'Projetos',
    experience: 'Experiência',
    skipToContent: 'Pular para o conteúdo',
  },
  actions: {
    openMenu: 'Buscar',
    toLight: 'Usar tema claro',
    toDark: 'Usar tema escuro',
    switchLanguage: 'Switch to English',
    viewAll: 'Ver todos',
  },
  scene: {
    place: 'Gravataí, RS',
    dragSun: 'Arraste o sol até ele se pôr',
    dragMoon: 'Arraste a lua até amanhecer',
    lowerSun: 'Pôr o sol e mudar para o tema escuro',
    lowerMoon: 'Pôr a lua e mudar para o tema claro',
  },
  hero: {
    bio: [
      'Construo produtos web de ponta a ponta com React, TypeScript, NestJS e PostgreSQL, da modelagem do banco à interface.',
      'Hoje trabalho na Hortti, a infraestrutura digital das Ceasas, que conecta as centrais de abastecimento do Brasil em um só lugar.',
    ],
    whatsapp: 'Chamar no WhatsApp',
    email: 'Enviar email',
  },
  github: {
    contributions: 'contribuições no último ano',
    perDay: 'por dia em média',
    streak: (days: number) => `Maior sequência: ${days} dias`,
    repos: (count: number) => `${count} repositórios públicos`,
    followers: (count: number) => `${count} seguidores`,
    since: (year: number) => `No GitHub desde ${year}`,
    less: 'Menos',
    more: 'Mais',
    day: (count: number, date: string) =>
      count === 1 ? `1 contribuição em ${date}` : `${count} contribuições em ${date}`,
    unavailable: 'O gráfico de contribuições não carregou.',
    seeOnGitHub: 'Ver no GitHub',
  },
  projects: {
    title: 'Projetos',
    count: (count: number) => `${count} projetos`,
    view: 'Ver projeto',
    screenshotAlt: (name: string) => `Tela do projeto ${name}`,
    highlights: 'Destaques',
    stack: 'Tecnologias',
    gallery: 'Telas',
    demo: 'Abrir site',
    code: (label: string) => (label === 'GitHub' ? 'Ver código' : `Código: ${label}`),
    back: 'Todos os projetos',
    next: 'Próximo projeto',
  },
  now: {
    title: 'Agora',
    updated: (date: string) => `Atualizado em ${date}`,
  },
  experience: {
    title: 'Experiência',
    count: (count: number) => `${count} cargos`,
  },
  about: {
    title: 'Sobre mim',
    paragraphs: [
      'Minha trajetória em tecnologia começou na infraestrutura de TI, com suporte, redes e configuração de ambientes, e evoluiu para o desenvolvimento de software. Nesse caminho, construí websites responsivos e interfaces otimizadas para diferentes dispositivos.',
      'Hoje sou Desenvolvedor de Software na Hortti, uma plataforma que digitaliza o comércio de hortifrúti e aproxima produtores, comerciantes e compradores das Ceasas. Lá desenvolvo funcionalidades completas, com testes de unidade e boas práticas de arquitetura.',
      'Quero seguir crescendo resolvendo problemas de verdade, e estou sempre aberto a desafios, boas conversas e oportunidades de aprendizado.',
    ],
  },
  education: {
    title: 'Formação',
    ongoing: 'cursando',
    completed: 'concluído',
  },
  skills: {
    title: 'Habilidades e tecnologias',
  },
  support: {
    title: 'Me pague um café',
    description:
      'Gostou do meu trabalho ou de algum projeto? Você pode deixar uma gorjeta no valor que quiser, por PIX ou cartão.',
    amountLabel: 'Valor',
    customAmountLabel: 'Outro valor (R$)',
    customAmountPlaceholder: 'ex.: 15,00',
    messageLabel: 'Mensagem (opcional)',
    messagePlaceholder: 'Deixe um recado',
    submit: 'Continuar para o pagamento',
    redirecting: 'Abrindo o pagamento…',
    secureNote: 'Você paga na página segura do Stripe e depois volta para cá.',
    confirming: 'Confirmando o pagamento…',
    paidTitle: 'Pagamento recebido!',
    paidDescription: (amount: string) => `Muito obrigado pelo café de ${amount}. Ele faz toda a diferença.`,
    unconfirmedTitle: 'Ainda sem confirmação',
    unconfirmedDescription:
      'O banco ainda não confirmou o pagamento. Se você já pagou, não precisa pagar de novo.',
    startOver: 'Voltar',
    errorGeneric: 'Não foi possível abrir o pagamento agora. Tente novamente em instantes.',
    unavailable: 'O pagamento está temporariamente indisponível.',
    invalidAmount: (min: string, max: string) => `Informe um valor entre ${min} e ${max}.`,
  },
  contact: {
    title: 'Vamos conversar',
    description:
      'Estou aberto a novas oportunidades, projetos e boas conversas sobre tecnologia. O jeito mais rápido de me encontrar é no WhatsApp.',
    whatsappMessage:
      'Olá, Pedro! Vi seu portfólio e gostei muito do seu trabalho. Queria saber mais — vamos conversar?',
  },
  menu: {
    title: 'Menu de comandos',
    placeholder: 'Buscar páginas, projetos e ações',
    empty: 'Nenhum resultado. Tente outro termo.',
    pages: 'Páginas',
    projects: 'Projetos',
    actions: 'Ações',
    copyEmail: 'Copiar email',
    emailCopied: 'Email copiado',
  },
  crew: {
    building: 'Montando a página',
    waiting: 'Role para continuar',
    done: 'Página pronta',
    skip: 'Pular',
    hide: 'Esconder cursores animados',
    show: 'Mostrar cursores animados',
  },
  resume: {
    download: 'Baixar currículo',
    generating: 'Gerando PDF…',
    failed: 'Falhou, tentar de novo',
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'O endereço pode ter mudado ou nunca ter existido.',
    home: 'Voltar ao início',
  },
}

export type Translation = typeof pt

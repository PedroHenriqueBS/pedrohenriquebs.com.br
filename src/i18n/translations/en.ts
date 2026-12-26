import type { Translation } from './pt'

export const en: Translation = {
  locale: 'en-US',
  nav: {
    label: 'Main',
    home: 'Home',
    projects: 'Projects',
    experience: 'Experience',
    skipToContent: 'Skip to content',
  },
  actions: {
    openMenu: 'Search',
    toLight: 'Use light theme',
    toDark: 'Use dark theme',
    switchLanguage: 'Mudar para português',
    viewAll: 'View all',
  },
  scene: {
    place: 'Gravataí, Brazil',
  },
  hero: {
    bio: [
      'I build web products end to end with React, TypeScript, NestJS and PostgreSQL, from database modeling to the interface.',
      "Today I work at Hortti, the digital infrastructure for Brazil's food supply centers (Ceasas), connecting them in a single place.",
    ],
    whatsapp: 'Message me on WhatsApp',
    email: 'Send email',
  },
  github: {
    contributions: 'contributions in the last year',
    perDay: 'per day on average',
    streak: (days) => `Longest streak: ${days} days`,
    repos: (count) => `${count} public repositories`,
    followers: (count) => `${count} followers`,
    since: (year) => `On GitHub since ${year}`,
    less: 'Less',
    more: 'More',
    day: (count, date) =>
      count === 1 ? `1 contribution on ${date}` : `${count} contributions on ${date}`,
    unavailable: "The contribution graph didn't load.",
    seeOnGitHub: 'View on GitHub',
  },
  projects: {
    title: 'Projects',
    count: (count) => `${count} projects`,
    view: 'View project',
    screenshotAlt: (name) => `Screenshot of ${name}`,
    highlights: 'Highlights',
    stack: 'Technologies',
    gallery: 'Screens',
    demo: 'Open site',
    code: (label) => (label === 'GitHub' ? 'View code' : `Code: ${label}`),
    back: 'All projects',
    next: 'Next project',
  },
  now: {
    title: 'Now',
    updated: (date) => `Updated ${date}`,
  },
  experience: {
    title: 'Experience',
    count: (count) => `${count} positions`,
  },
  about: {
    title: 'About me',
    paragraphs: [
      'My journey in tech started in IT infrastructure, with support, networking and environment setup, and evolved into software development. Along the way I built responsive websites and interfaces optimized for different devices.',
      "Today I'm a Software Developer at Hortti, a platform that digitizes the fresh-produce trade and brings growers, merchants and buyers at the Ceasas closer together. There I build complete features, with unit testing and architecture best practices.",
      'I want to keep growing by solving real problems, and I am always open to challenges, good conversations and learning opportunities.',
    ],
  },
  education: {
    title: 'Education',
    ongoing: 'ongoing',
    completed: 'completed',
  },
  skills: {
    title: 'Skills and technologies',
  },
  support: {
    title: 'Buy me a coffee',
    description: 'Enjoyed my work or one of my projects? You can leave a tip of any amount, by card or PIX.',
    amountLabel: 'Amount',
    customAmountLabel: 'Custom amount (R$)',
    customAmountPlaceholder: 'e.g. 15,00',
    messageLabel: 'Message (optional)',
    messagePlaceholder: 'Leave a note',
    submit: 'Continue to payment',
    redirecting: 'Opening payment…',
    secureNote: "You pay on Stripe's secure page and then come back here.",
    confirming: 'Confirming your payment…',
    paidTitle: 'Payment received!',
    paidDescription: (amount) => `Thank you so much for the ${amount} coffee. It makes all the difference.`,
    unconfirmedTitle: 'Not confirmed yet',
    unconfirmedDescription:
      "The bank hasn't confirmed the payment yet. If you have already paid, there's no need to pay again.",
    startOver: 'Go back',
    errorGeneric: "Couldn't open the payment page right now. Please try again in a moment.",
    unavailable: 'Payments are temporarily unavailable.',
    invalidAmount: (min, max) => `Enter an amount between ${min} and ${max}.`,
  },
  contact: {
    title: "Let's talk",
    description:
      "I'm open to new opportunities, projects and good conversations about tech. The fastest way to reach me is WhatsApp.",
    whatsappMessage:
      "Hi, Pedro! I came across your portfolio and really liked your work. I'd love to know more — can we talk?",
  },
  menu: {
    title: 'Command menu',
    placeholder: 'Search pages, projects and actions',
    empty: 'No results. Try another term.',
    pages: 'Pages',
    projects: 'Projects',
    actions: 'Actions',
    copyEmail: 'Copy email',
    emailCopied: 'Email copied',
  },
  crew: {
    building: 'Building the page',
    waiting: 'Scroll to continue',
    done: 'Page ready',
    skip: 'Skip',
    hide: 'Hide animated cursors',
    show: 'Show animated cursors',
  },
  resume: {
    download: 'Download résumé',
    generating: 'Generating PDF…',
    failed: 'Failed, try again',
  },
  notFound: {
    title: 'Page not found',
    description: 'The address may have changed or never existed.',
    home: 'Back to home',
  },
}

import type { Localized } from '../i18n'
import devflixHome from '../assets/projects/streaming.webp'
import devflixProfiles from '../assets/projects/devflix-profiles.webp'
import devflixSearch from '../assets/projects/devflix-search.webp'
import devflixTitle from '../assets/projects/devflix-title-detail.webp'
import findevDashboard from '../assets/projects/findev-dashboard.webp'
import findevInvestments from '../assets/projects/findev-investments.webp'
import findevMarket from '../assets/projects/findev-market.webp'
import findevWallet from '../assets/projects/findev-wallet.webp'
import playstationHome from '../assets/projects/lp-playstation.webp'

export interface Screenshot {
  src: string
  caption: Localized
}

export interface Project {
  slug: string
  name: string
  year: number
  /** Shown on the home page. */
  featured: boolean
  /** Without a cover, the card prints a dithered illustration instead. */
  cover?: string
  summary: Localized
  overview: Localized
  highlights: readonly Localized[]
  stack: readonly string[]
  repos: readonly { label: string; url: string }[]
  demo?: string
  gallery: readonly Screenshot[]
}

const repo = (name: string) => `https://github.com/PedroHenriqueBS/${name}`

export const projects: readonly Project[] = [
  {
    slug: 'devflix',
    name: 'DevFlix',
    year: 2026,
    featured: true,
    cover: devflixHome,
    summary: {
      pt: 'Plataforma de streaming com perfis, busca em tempo real e catálogo do TMDB.',
      en: 'Streaming platform with profiles, real-time search and a TMDB catalog.',
    },
    overview: {
      pt: 'Uma plataforma de streaming completa, do login ao player de trailer. O front é em Vue 3 com Pinia, e o back em NestJS com Prisma e PostgreSQL serve o catálogo de filmes, séries e desenhos do TMDB.',
      en: 'A complete streaming platform, from login to the trailer player. The front end is Vue 3 with Pinia, and a NestJS back end with Prisma and PostgreSQL serves the TMDB catalog of movies, shows and cartoons.',
    },
    highlights: [
      {
        pt: 'Autenticação JWT com access token e refresh token rotativo em cookie httpOnly.',
        en: 'JWT authentication with an access token and a rotating refresh token in an httpOnly cookie.',
      },
      {
        pt: 'Até 5 perfis por conta, cada um com avatar, lista e histórico próprios salvos no banco.',
        en: 'Up to 5 profiles per account, each with its own avatar, list and history stored in the database.',
      },
      {
        pt: 'O backend faz proxy do TMDB, então a chave da API nunca chega ao navegador.',
        en: 'The back end proxies TMDB, so the API key never reaches the browser.',
      },
      {
        pt: 'Página de título com temporadas, episódios, títulos parecidos e player de trailer.',
        en: 'Title page with seasons, episodes, similar titles and a trailer player.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Pinia', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
    repos: [{ label: 'GitHub', url: repo('streaming') }],
    gallery: [
      { src: devflixTitle, caption: { pt: 'Detalhe do título', en: 'Title details' } },
      { src: devflixSearch, caption: { pt: 'Busca em tempo real', en: 'Real-time search' } },
      { src: devflixProfiles, caption: { pt: 'Seleção de perfis', en: 'Profile picker' } },
    ],
  },
  {
    slug: 'findev',
    name: 'FinDev',
    year: 2026,
    featured: true,
    cover: findevDashboard,
    summary: {
      pt: 'Finanças pessoais com carteira, cartões e investimentos simulados com cotações da B3.',
      en: 'Personal finance with a wallet, cards and simulated investing on B3 stock quotes.',
    },
    overview: {
      pt: 'Um app de finanças pessoais que junta ganhos, gastos, cartões e contas em um só painel, com investimentos simulados a partir de cotações reais da B3 via brapi. O front usa Astro com ilhas React, e a API é em NestJS com Prisma e PostgreSQL.',
      en: 'A personal finance app that brings income, spending, cards and accounts into one dashboard, with simulated investing based on real B3 quotes from brapi. The front end uses Astro with React islands, and the API is NestJS with Prisma and PostgreSQL.',
    },
    highlights: [
      {
        pt: 'Transações, compras de ações e faturas atualizam o saldo dentro de uma única transação no banco.',
        en: 'Transactions, stock trades and card bills update the balance inside a single database transaction.',
      },
      {
        pt: 'As cotações passam pelo backend com cache. Se a brapi falhar, o app usa o último valor salvo.',
        en: 'Quotes go through the back end with a cache. If brapi fails, the app uses the last saved value.',
      },
      {
        pt: 'Planos Básico e Premium, com recursos de investimento bloqueados na API e no front.',
        en: 'Basic and Premium plans, with investment features gated in both the API and the front end.',
      },
      {
        pt: 'Relatório mensal, histórico de rendimento e gráficos em SVG feitos sem biblioteca.',
        en: 'Monthly report, yield history and SVG charts built without a library.',
      },
    ],
    stack: ['Astro', 'React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
    repos: [{ label: 'GitHub', url: repo('finances') }],
    gallery: [
      { src: findevWallet, caption: { pt: 'Carteira', en: 'Wallet' } },
      { src: findevInvestments, caption: { pt: 'Investimentos', en: 'Investments' } },
      { src: findevMarket, caption: { pt: 'Mercado', en: 'Market' } },
    ],
  },
  {
    slug: 'waiterapp',
    name: 'WaiterApp',
    year: 2026,
    featured: false,
    summary: {
      pt: 'Painel de pedidos para restaurante, da fila de espera ao prato pronto.',
      en: 'Restaurant order board, from the waiting queue to the finished dish.',
    },
    overview: {
      pt: 'Um sistema de pedidos para restaurante em dois repositórios: uma API em Express com MongoDB e um painel em React onde a cozinha acompanha e avança cada pedido.',
      en: 'A restaurant ordering system in two repositories: an Express API with MongoDB and a React board where the kitchen tracks and moves each order forward.',
    },
    highlights: [
      {
        pt: 'Quadro com três etapas: fila de espera, em preparação e pronto para servir.',
        en: 'Three-stage board: waiting queue, in preparation and ready to serve.',
      },
      {
        pt: 'Detalhe do pedido com itens, total, mudança de status e cancelamento.',
        en: 'Order details with items, total, status changes and cancellation.',
      },
      {
        pt: 'API REST com categorias, produtos com upload de imagem e pedidos por mesa.',
        en: 'REST API with categories, products with image upload and orders per table.',
      },
    ],
    stack: ['React', 'TypeScript', 'styled-components', 'Express', 'MongoDB'],
    repos: [
      { label: 'Front-end', url: repo('waiterapp-front') },
      { label: 'API', url: repo('waiterapp-api') },
    ],
    gallery: [],
  },
  {
    slug: 'lp-playstation',
    name: 'LP PlayStation',
    year: 2024,
    featured: false,
    cover: playstationHome,
    summary: {
      pt: 'Recriação do site da PlayStation em Angular, com carrosséis interativos.',
      en: 'A recreation of the PlayStation website in Angular, with interactive carousels.',
    },
    overview: {
      pt: 'Um estudo de interface que recria o site da PlayStation em Angular, com foco em responsividade e carregamento.',
      en: 'An interface study that recreates the PlayStation website in Angular, focused on responsiveness and loading.',
    },
    highlights: [
      { pt: 'Carrosséis interativos com Swiper.', en: 'Interactive carousels with Swiper.' },
      {
        pt: 'Layout responsivo do celular ao desktop com Tailwind CSS.',
        en: 'Responsive layout from phone to desktop with Tailwind CSS.',
      },
      { pt: 'Lazy loading e imagens otimizadas.', en: 'Lazy loading and optimized images.' },
    ],
    stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'Swiper'],
    repos: [{ label: 'GitHub', url: repo('lp-playstation') }],
    demo: 'https://play-station-chi.vercel.app',
    gallery: [],
  },
]

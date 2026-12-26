# pedrohenriquebs.com.br

Portfólio pessoal de **Pedro Henrique** — desenvolvedor Full Stack.

Site bilíngue (PT/EN) com tema claro e escuro, páginas de projeto, menu de comandos (<kbd>Ctrl</kbd> <kbd>K</kbd>), gráfico de contribuições do GitHub e uma seção de apoio por **PIX ou cartão** (Stripe). O banner mostra o Morro Itacolomi e o Rio Gravataí em dither, com o sol e a lua na posição da hora atual.

Ao abrir a página inicial, cursores com nomes de modelos de IA montam os blocos conforme eles aparecem na tela e depois seguem o mouse. Dá para pular ou desligar pelo menu de comandos, e quem usa "reduzir movimento" não vê a animação.

Quatro partes são interativas:

- **Banner:** arraste o sol para trás do morro e o site anoitece. O rio faz ondas sob o mouse.
- **Contribuições:** o gráfico do GitHub vira um quebra-blocos, com um tijolo por dia com commit.
- **Quebre a transação:** simulação da compra de ações do FinDev, em que dá para derrubar o servidor no meio.
- **Da cruz ao túmulo vazio:** cena em 3D no fim da página inicial, conduzida pela rolagem. É um shader próprio (`src/shaders/dawn.frag`), sem biblioteca 3D.

Layout inspirado em [isaquebock.com](https://isaquebock.com), com código próprio.

## Stack

- **Frontend:** [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) + [Vite](https://vite.dev)
- **Rotas:** [React Router](https://reactrouter.com)
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com)
- **Currículo:** PDF gerado no navegador com [jsPDF](https://github.com/parallax/jsPDF), em português ou inglês
- **Backend:** [Vercel Serverless Functions](https://vercel.com/docs/functions) (`/api`)
- **Pagamentos:** [Stripe Checkout](https://docs.stripe.com/payments/checkout) — PIX e cartão, na página do próprio Stripe
- **Dados dinâmicos:** [GitHub REST API](https://docs.github.com/rest) (repositórios e seguidores, com fallback estático) e calendário público de contribuições via `/api/contributions`

## Estrutura

```
api/                    # Serverless functions (Vercel)
  _lib/contributions.ts # Lê o calendário público de contribuições do GitHub
  checkout.ts           # POST cria a página de pagamento · GET ?id= diz se foi pago
  contributions.ts      # GET com cache de 1 hora na borda
src/
  components/           # layout/ · crew/ (cursores) · scene/ (canvas em dither) · sections/ · ui/
  data/                 # Conteúdo do site (perfil, projetos, agora, experiência, formação, skills)
  hooks/                # useContributions, useCheckout, useGitHubProfile...
  i18n/                 # Contexto de idioma + dicionários PT/EN
  lib/                  # Clients, motor de dither (dither.ts), cenas (scenes.ts), céu do banner (sky.ts), cursores (crew.ts), jogo (breakout.ts), simulação (transactionDemo.ts), cena 3D (dawn.ts) e currículo (resume.ts)
  pages/                # Uma por rota: /, /projetos, /projetos/:slug, /experiencia
  shaders/              # Cena 3D em GLSL
  styles/               # Tokens de cor dos dois temas e estilos globais
  theme/                # Contexto de tema claro/escuro
```

### Atualizando o conteúdo

- **Novo projeto:** adicione um item em `src/data/projects.ts` (a página é criada sozinha) e a URL em `public/sitemap.xml`.
- **Currículo:** resumo e competências ficam em `src/data/resume.ts`; os tópicos de cada cargo, no campo `achievements` de `src/data/experience.ts`. O resto vem dos dados do site.
- **Seção "Agora":** edite `src/data/now.ts` e atualize o campo `updated`.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # opcional: só para testar o pagamento
npm run dev                  # frontend + /api na mesma porta
```

O `vite.config.ts` serve as functions de `/api` localmente, sem precisar da CLI da Vercel. Ao criar uma function nova, registre a rota ali.

### Testando o pagamento

1. Em [dashboard.stripe.com](https://dashboard.stripe.com), no ambiente de teste, copie a chave secreta (`sk_test_...`) para o `.env.local`.
2. Ative o **PIX** em **Settings → Payment methods**. Os métodos exibidos vêm dessa tela, não do código.
3. Cartão de teste: `4242 4242 4242 4242`, com qualquer validade futura e CVC. No PIX, use o CPF `000.000.000-00` e o botão de simular.

O texto do pagamento fala em gorjeta de propósito: o Stripe só aceita doações para causas beneficentes, e não no Brasil.

### Variáveis de ambiente

| Variável            | Descrição                                      |
| ------------------- | ---------------------------------------------- |
| `STRIPE_SECRET_KEY` | Chave secreta do Stripe (de teste ou produção). |

## Scripts

| Comando           | Ação                                    |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento (Vite)      |
| `npm run build`   | Type-check (`tsc -b`) + build de produção |
| `npm run lint`    | ESLint                                  |
| `npm run preview` | Serve o build de produção localmente    |

## Deploy (Vercel)

1. Importe o repositório em [vercel.com/new](https://vercel.com/new) — o preset **Vite** é detectado automaticamente e a pasta `api/` vira serverless functions.
2. Em **Settings → Environment Variables**, adicione `STRIPE_SECRET_KEY` com a chave de **produção** (`sk_live_...`) em Production e a de teste em Preview.
3. Aponte o domínio `pedrohenriquebs.com.br` em **Settings → Domains**.

Sem a variável configurada o site funciona normalmente — apenas a seção de apoio responde como indisponível.

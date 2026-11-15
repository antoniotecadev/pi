# Preparação Inteligente

Plataforma web (mobile-first, PWA) de preparação para concursos públicos em Angola, com foco no concurso do **MININT**.

Stack: Next.js 16 (App Router), React 19, Tailwind 4, Prisma 4 + PostgreSQL (Neon).

## Arranque local

```bash
npm install
cp .env.example .env.local  # preencher os valores (ver comentários no ficheiro)
npm run db:generate         # gera o cliente Prisma
npm run db:migrate          # aplica as migrações em prisma/migrations
npm run dev                 # http://localhost:3000
```

Os comandos `db:*` lêem o `.env.local` (a CLI do Prisma 4, sozinha, só lê `.env`). Requer Node 20.6 ou superior.

## Variáveis de ambiente

Todas estão documentadas, com instruções, em [`.env.example`](.env.example). Resumo:

| Variável | Obrigatória | Para quê |
|---|---|---|
| `DATABASE_URL` | Sim | Neon **com** pooling (`-pooler`), terminando em `?sslmode=require&pgbouncer=true&connect_timeout=15` |
| `DIRECT_URL` | Sim | Neon **sem** pooling (ligação directa), usada pelas migrações |
| `EXAM_SIGNING_SECRET` | Sim (produção) | Assina os simulados (mín. 32 caracteres: `openssl rand -hex 32`) |
| `ADMIN_PHONE`, `ADMIN_USERNAME` | Sim | Identificam a conta de administrador |
| `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_SALT` | Sim | Senha do admin (gerar com `scripts/generate-admin-password.ts`) |
| `NEXT_PUBLIC_APP_URL` | Recomendada | URL pública (SEO, sitemap) |
| `GEMINI_API_KEY` | Não | Dicas de estudo geradas por IA (sem ela usa dicas locais) |
| `MININT_EXAM_DATE`, `MED_EXAM_DATE`, `MINSA_EXAM_DATE` | Não | Data oficial do concurso (`AAAA-MM-DD`). Sem data, não se mostra contagem decrescente |

## Base de dados (Neon) e deploy

- A aplicação usa a ligação com pooling (`DATABASE_URL`); as migrações usam a directa (`DIRECT_URL`).
- Aplicar migrações antes de cada deploy que altere o esquema: `npm run db:migrate` (a partir do teu computador, com o `.env.local` a apontar para o Neon).
- Na Vercel, definir **todas** as variáveis do `.env.example` (incluindo `DIRECT_URL`). O `postinstall` gera o cliente Prisma em cada build.
- Escolher a mesma região para o Neon e para as funções da Vercel (ex: Frankfurt, `eu-central-1`), a mais próxima de Angola.
- Plano gratuito do Neon: a base de dados suspende-se após ~5 min sem tráfego; o primeiro pedido seguinte demora cerca de 0,5–1 s a mais.

## Estrutura

- `app/`: páginas e rotas de API (`/simulado`, `/smart-reader-interface`, `/student-hub`, `/admin`…)
- `data/minint-core/`: as 5 matérias obrigatórias do MININT e as perguntas comentadas (cada pergunta tem `referencia`)
- `lib/exam/`: motor de exame (selecção, tempo por pergunta, correcção, token assinado)
- `lib/offline/`: pacotes offline cifrados e ligados ao aparelho (Premium)
- `public/sw.js`: Service Worker (páginas e ficheiros estáticos offline)
- `prisma/`: esquema e migrações
- `scripts/`: utilitários (senha do admin, importação de perguntas; fontes em `scripts/fontes/`)

## Notas

- O projecto usa **Prisma 4**: o `url` da base de dados fica no `schema.prisma`. O `.vscode/settings.json` fixa a extensão do VS Code nas regras do Prisma 6 para não mostrar avisos do Prisma 7.
- O conteúdo Premium só é entregue pela API após validação da subscrição no servidor.

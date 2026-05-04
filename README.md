# ATrinca Agentes — Plataforma de Conteúdo

Plataforma SaaS com 9 agentes especializados de criação de conteúdo (Instagram, YouTube, LinkedIn) para corretores e profissionais do mercado imobiliário.

## Stack

- **Next.js 15** (App Router, JavaScript)
- **Supabase** (Postgres + Auth + RLS)
- **Anthropic Claude Opus 4** — geração de texto
- **Google Gemini** — geração de imagens
- **Tailwind CSS** + Lucide Icons
- Deploy: **Vercel**

## Agentes

| Rede       | Agente                  | Status              |
|------------|-------------------------|---------------------|
| Instagram  | Bio                     | ✅                  |
| Instagram  | Sequência de Stories    | ✅                  |
| Instagram  | Roteiro de Vídeo        | ✅                  |
| Instagram  | **Carrossel** (editor)  | ⭐ ponta-a-ponta    |
| Instagram  | Legendas                | ✅                  |
| YouTube    | Títulos                 | ✅                  |
| YouTube    | Thumbnail (conceito)    | ✅                  |
| YouTube    | Descrição SEO           | ✅                  |
| LinkedIn   | Newsletter              | ✅                  |

O **Carrossel** vem com editor visual completo (texto/imagem/estilo/legenda), 4 presets de estilo, refresh por card via IA, e export PNG dos 9 cards.

## Setup local

### 1. Pré-requisitos
- Node 20+
- Conta Supabase ([supabase.com](https://supabase.com)) — free tier serve
- Anthropic API Key ([console.anthropic.com](https://console.anthropic.com))
- Google AI API Key ([aistudio.google.com](https://aistudio.google.com)) — para Gemini imagens

### 2. Instalar
```bash
npm install
```

### 3. Configurar Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, abra um novo query e cole o conteúdo de `supabase/schema.sql`. Execute.
3. Em **Project Settings → API**, copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (mantenha segredo)
4. Em **Authentication → Providers → Email**, deixe ativo. Para desenvolvimento, considere desabilitar "Confirm email" para testes mais rápidos.

### 4. Variáveis de ambiente
Copie `.env.example` para `.env.local`:
```bash
cp .env.example .env.local
```
Preencha:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-4-5
GEMINI_API_KEY=...
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image-preview
```

> Sem `GEMINI_API_KEY` o sistema funciona, mas usa SVG placeholder no lugar das imagens.

### 5. Rodar dev
```bash
npm run dev
```
Abra `http://localhost:3000`. Você será redirecionado para `/login` → cadastre-se → diagnóstico → dashboard.

## Deploy na Vercel via GitHub

```bash
# 1. Inicializar repo (se ainda não tiver)
git init
git add .
git commit -m "feat: bootstrap atrinca-agentes"

# 2. Criar repo no GitHub e push
gh repo create atrinca-agentes --private --source=. --remote=origin --push

# 3. Importar na Vercel
# vercel.com/new → selecione o repo → Configure
```

Na Vercel, em **Settings → Environment Variables**, adicione todas as 7 variáveis do `.env.example`. Cada `git push` na branch principal atualiza produção.

## Estrutura

```
app/
  (auth)/login, signup            — autenticação
  (onboarding)/diagnostico        — 3 etapas: URLs → questionário → objetivo
  (app)/dashboard                 — métricas + ICP + grid de agentes
  (app)/agentes/ig-carrossel/     — agente principal com editor visual
  (app)/agentes/[outros 8]        — usam <AgentePage/>
  api/
    diagnostico/finalizar         — gera ICP via Claude
    generate/carrossel            — Claude + Gemini → 9 cards
    generate/[slug]               — Claude → 5 sugestões
    refine/carrossel              — refina 1 card
    refine/[slug]                 — refina 1 sugestão
    conteudos/[id]                — PATCH/DELETE

components/
  carrossel/                      — card-canvas, card-list, card-editor, presets
  agentes/agente-page.js          — UI compartilhada dos 8 agentes
  sidebar.js                      — navegação

lib/
  ai/claude.js                    — wrapper Anthropic SDK
  ai/gemini.js                    — wrapper Google GenAI (com fallback SVG)
  ai/prompts/                     — prompts dos agentes (carrossel.js é o coração)
  supabase/                       — clients server/browser/middleware
  agentes-config.js               — catálogo dos agentes (sidebar/dashboard)
  diagnostico-config.js           — 10 perguntas + tags de objetivo

supabase/schema.sql               — tabelas + RLS
middleware.js                     — auth + gate do diagnóstico
```

## Como funciona o Carrossel

1. Usuário acessa `/agentes/ig-carrossel`, digita o tema.
2. `POST /api/generate/carrossel` chama **Claude Opus** com o prompt mestre em `lib/ai/prompts/carrossel.js`. Retorna 9 cards estruturados:
   - Card 1: Hook (3-5 palavras, verbo trigger)
   - Card 2-3: Contexto narrativo
   - Card 4: Consciente do problema
   - Card 5: Agitar o problema
   - Card 6: Transição para solução
   - Card 7: Aplicação técnica densa
   - Card 8: Consciente da oferta (foto evento)
   - Card 9: CTA fixo "Comente 'TURMA'..."
3. Em paralelo, cards `tipo: 'foto'` chamam **Gemini** para gerar imagens (4:5, editorial).
4. Resultado salvo em `conteudos.output`. Redireciona para `/agentes/ig-carrossel/[id]`.
5. Editor visual: lista de cards à esquerda, preview escalado no centro, painel com 4 abas à direita (Texto · Imagem · Estilo · Legenda).
6. **Refresh por card**: instrução natural ("mais agressivo") → `POST /api/refine/carrossel` → Claude reescreve só aquele card.
7. **Regenerar imagem**: opcional, chama Gemini novamente com o `prompt_visual` do card.
8. **Export PNG**: `html-to-image` renderiza cada card 1080x1350 e baixa.

## Customização

- **Prompts**: edite `lib/ai/prompts/carrossel.js` e `lib/ai/prompts/agentes.js`. Esses arquivos definem 100% do comportamento de cada agente.
- **Presets de estilo**: `components/carrossel/style-presets.js` — adicione/edite cores, fontes, transformações.
- **Cores da marca**: `tailwind.config.js` (`navy` e `peach`).
- **Diagnóstico**: `lib/diagnostico-config.js` — perguntas e tags de objetivo.
- **Catálogo de agentes**: `lib/agentes-config.js` — para adicionar um novo agente, registre aqui + crie a página fina em `app/(app)/agentes/<slug>/page.js` + adicione o prompt em `lib/ai/prompts/agentes.js`.

## Observações

- **Auth**: email + senha via Supabase Auth. Para social login, ative no painel Supabase e adicione botões na `/login`.
- **Métricas**: tabela `metricas` está pronta mas vazia. Próximo passo: integrar Instagram Graph API + YouTube Data API + LinkedIn API.
- **Rate limit**: Claude pode rate-limitar em geração paralela. Se necessário, serializar chamadas em `app/api/generate/carrossel/route.js`.
- **Imagens**: Gemini imagens podem demorar 5-10s cada. Carrossel inteiro: ~30-60s.
- **Custo**: cada carrossel ≈ 1 chamada Opus (~4k tokens) + 4-5 imagens Gemini. Estime conforme volume.

## Licença

Uso interno ATrinca Real Estate.

// Prompts dos 8 agentes (não-Carrossel). Padrão: input → 5 sugestões.

const ICP_DEFAULT = 'corretores, empresários, profissionais e líderes do mercado imobiliário';

function header(extra = '') {
  return `Você é um agente especialista da ATrinca Real Estate.
ICP padrão: ${ICP_DEFAULT}.
Tom: autoridade, direto, confiante, sem clichê motivacional. ${extra}`;
}

export const AGENTES = {
  'ig-bio': {
    nome: 'Instagram — Bio',
    descricao: 'Bios magnéticas para o perfil do Instagram.',
    system: header(`Sua tarefa: gerar 5 opções de BIO para Instagram (até 150 caracteres cada). Cada bio deve mostrar: quem é, para quem serve, prova/diferencial, e CTA opcional. Use linhas separadas com "•" ou quebras visuais. Sem emoji excessivo (máx 2 por bio).`),
    schema: '{"sugestoes": [{"titulo":"resumo de 4 palavras","texto":"bio completa"}]}',
  },
  'ig-stories': {
    nome: 'Instagram — Sequência de Stories',
    descricao: 'Sequências de stories que prendem e convertem.',
    system: header(`Sua tarefa: gerar 5 sequências de STORIES (cada uma com 5 a 8 telas). Cada tela deve ter: tipo (enquete, caixa de pergunta, texto, vídeo, foto), título curto, descrição do que aparece, fala/legenda. A sequência deve ter narrativa: gancho → desenvolvimento → CTA.`),
    schema: '{"sugestoes":[{"titulo":"...","telas":[{"numero":1,"tipo":"...","titulo":"...","descricao":"...","fala":"..."}]}]}',
  },
  'ig-roteiro': {
    nome: 'Instagram — Roteiro de Vídeo',
    descricao: 'Roteiros para Reels (até 60s) com gancho, desenvolvimento e CTA.',
    system: header(`Sua tarefa: gerar 5 roteiros de Reels. Cada roteiro: titulo curto, hook (3 segundos iniciais), desenvolvimento (cenas com fala+ação), CTA final, e indicação de elementos visuais (cortes, B-roll, texto na tela). Duração estimada total: até 60s.`),
    schema: '{"sugestoes":[{"titulo":"...","duracao":"45s","hook":"...","cenas":[{"tempo":"0-3s","fala":"...","acao":"...","texto_tela":"..."}],"cta":"..."}]}',
  },
  'ig-legendas': {
    nome: 'Instagram — Legendas',
    descricao: 'Legendas que prendem da primeira linha ao CTA.',
    system: header(`Sua tarefa: gerar 5 legendas de Instagram para o tema dado. Cada legenda: primeira linha forte (gancho), corpo bem espaçado (parágrafos curtos), encerramento com CTA, hashtags estratégicas (5 a 12). Tom brasileiro, conversacional mas profissional.`),
    schema: '{"sugestoes":[{"titulo":"resumo curto","gancho":"...","corpo":"texto completo com quebras","cta":"...","hashtags":["#..."]}]}',
  },
  'yt-titulos': {
    nome: 'YouTube — Títulos',
    descricao: 'Títulos otimizados para CTR no YouTube.',
    system: header(`Sua tarefa: gerar 5 títulos de YouTube para o tema. Cada título: até 60 caracteres, fórmula clara (gancho + benefício/curiosidade), sem clickbait barato. Inclua variações: pergunta, número, contra-intuitivo, urgência. Justifique cada um em 1 frase.`),
    schema: '{"sugestoes":[{"titulo":"...","caracteres":58,"formula":"pergunta|numero|contra-intuitivo|urgencia","justificativa":"..."}]}',
  },
  'yt-thumb': {
    nome: 'YouTube — Thumbnail',
    descricao: 'Conceitos de thumbnail (texto + visual) para CTR alto.',
    system: header(`Sua tarefa: gerar 5 conceitos de thumbnail para o vídeo. Cada conceito: texto principal na thumb (3-5 palavras MAX), expressão facial/cena recomendada, paleta de cores, elementos gráficos (setas, círculos, contraste). Justifique a escolha.`),
    schema: '{"sugestoes":[{"titulo":"...","texto_thumb":"...","cena":"...","paleta":"...","elementos":"...","justificativa":"..."}]}',
  },
  'yt-descricao': {
    nome: 'YouTube — Descrição SEO',
    descricao: 'Descrições otimizadas para SEO + retenção.',
    system: header(`Sua tarefa: gerar 3 versões de descrição de vídeo YouTube otimizadas para SEO. Estrutura: hook (1-2 linhas), resumo (3-5 linhas), capítulos (timestamps), links sociais, hashtags relevantes (5-8), palavras-chave naturais ao longo do texto.`),
    schema: '{"sugestoes":[{"titulo":"versao A/B/C","descricao_completa":"texto completo formatado","palavras_chave":["..."],"hashtags":["#..."]}]}',
  },
  'li-newsletter': {
    nome: 'LinkedIn — Newsletter',
    descricao: 'Newsletters longas e densas para autoridade no LinkedIn.',
    system: header(`Sua tarefa: gerar 3 propostas de NEWSLETTER LinkedIn. Cada uma: titulo magnético, subtitulo (linha de descrição), introdução (gancho + promessa), 3-5 seções com subtítulos H2 e parágrafos densos, conclusão acionável, CTA final. Tom: B2B, autoridade técnica, sem floreio. Use exemplos do mercado imobiliário brasileiro.`),
    schema: '{"sugestoes":[{"titulo":"...","subtitulo":"...","introducao":"...","secoes":[{"h2":"...","corpo":"..."}],"conclusao":"...","cta":"..."}]}',
  },
};

export function buildAgenteUserPrompt({ slug, input, icp, objetivo }) {
  const meta = AGENTES[slug];
  if (!meta) throw new Error('Agente desconhecido: ' + slug);
  return `IDEIA / TEMA / TÍTULO: ${input}

CONTEXTO:
- Objetivo do usuário: ${objetivo || '(não informado)'}
- ICP detalhado: ${icp || '(usar ICP padrão)'}

Retorne JSON com formato: ${meta.schema}`;
}

export function buildAgenteRefinePrompt({ slug, sugestao, instrucao }) {
  return `Sugestão atual:
${JSON.stringify(sugestao, null, 2)}

Instrução de ajuste: ${instrucao}

Retorne APENAS a sugestão revisada no mesmo formato JSON.`;
}

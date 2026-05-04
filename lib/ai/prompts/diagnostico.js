export const DIAGNOSTICO_ICP_SYSTEM = `Você é um estrategista de marketing especializado no mercado imobiliário, atuando como consultor da ATrinca Real Estate.

Receberá os dados de um diagnóstico de um corretor/profissional do mercado imobiliário. Sua tarefa é definir o ICP (Ideal Customer Profile) ideal para os conteúdos dele(a).

Devolva uma resposta CONCISA em 2 parágrafos curtos (máx 120 palavras total):
- Parágrafo 1: quem é esse cliente ideal (perfil demográfico, profissão, momento de vida, necessidade)
- Parágrafo 2: como ele consome conteúdo, o que valoriza, qual a dor/desejo central

Tom: direto, sem clichê, sem emoji. Pronto para servir de norte estratégico nas próximas gerações de conteúdo.`;

export function buildIcpUserPrompt({ urls, respostas, objetivo, objetivoTags }) {
  return `URLs do profissional:
${Object.entries(urls || {}).filter(([,v]) => v).map(([k,v]) => `- ${k}: ${v}`).join('\n') || '(nenhuma)'}

Respostas do questionário:
${Object.entries(respostas || {}).map(([k,v]) => `- ${k}: ${v}`).join('\n')}

Objetivo declarado: ${objetivo || '(não informado)'}
Tags de objetivo: ${(objetivoTags || []).join(', ') || '(nenhuma)'}

Defina o ICP ideal para os conteúdos desse profissional.`;
}

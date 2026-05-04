import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-4-5';

/**
 * Chama Claude Opus e retorna o texto da resposta.
 * @param {object} opts
 * @param {string} opts.system - mensagem de sistema
 * @param {string} opts.user - prompt do usuário
 * @param {number} [opts.maxTokens=4096]
 * @param {boolean} [opts.json=false] - força resposta JSON limpa
 */
export async function askClaude({ system, user, maxTokens = 4096, json = false }) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: system + (json ? '\n\nResponda APENAS com JSON válido. Nada antes, nada depois. Sem ```json blocks.' : ''),
    messages: [{ role: 'user', content: user }],
  });

  const text = response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();

  if (json) {
    // limpeza defensiva: remove fences se vierem mesmo assim
    const cleaned = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      // tenta extrair primeiro objeto/array
      const match = cleaned.match(/[\[{][\s\S]*[\]}]/);
      if (match) return JSON.parse(match[0]);
      throw new Error('Claude retornou JSON inválido: ' + cleaned.slice(0, 200));
    }
  }
  return text;
}

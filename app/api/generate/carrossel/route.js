import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askClaude } from '@/lib/ai/claude';
import { generateImage } from '@/lib/ai/gemini';
import { CARROSSEL_SYSTEM, buildCarrosselUserPrompt } from '@/lib/ai/prompts/carrossel';

export const maxDuration = 120;

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  const { tema, tom } = await req.json();
  if (!tema?.trim()) return NextResponse.json({ error: 'Tema obrigatório' }, { status: 400 });

  const { data: diag } = await supabase.from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();

  // 1) Claude Opus gera estrutura dos 9 cards
  const inputPrompt = `${tema}${tom ? `\n\nTom solicitado: ${tom}` : ''}`;
  let estrutura;
  try {
    estrutura = await askClaude({
      system: CARROSSEL_SYSTEM,
      user: buildCarrosselUserPrompt({ tema: inputPrompt, icp: diag?.icp_sugerido, objetivo: diag?.objetivo }),
      maxTokens: 4096,
      json: true,
    });
  } catch (e) {
    console.error('[carrossel] Claude falhou:', e.message);
    return NextResponse.json({ error: 'Falha ao gerar texto: ' + e.message }, { status: 500 });
  }

  if (!estrutura?.cards || !Array.isArray(estrutura.cards)) {
    return NextResponse.json({ error: 'Estrutura inválida retornada.' }, { status: 500 });
  }

  // 2) Para cards tipo='foto' e tipo='cta'(=8 também), gera imagem em paralelo
  const cards = await Promise.all(estrutura.cards.map(async (c) => {
    let imagem = null;
    if (c.tipo === 'foto' && c.prompt_visual) {
      try {
        const { dataUrl } = await generateImage(
          `Imagem fotográfica realista, qualidade editorial, vertical 4:5, alto contraste, mercado imobiliário brasileiro: ${c.prompt_visual}`
        );
        imagem = dataUrl;
      } catch (e) {
        console.error('[carrossel] gemini falhou card', c.numero, e.message);
      }
    }
    return { ...c, imagem };
  }));

  const output = {
    tema_resumido: estrutura.tema_resumido || tema.slice(0, 60),
    cards,
    legenda: cards.find(c => c.legenda_caption)?.legenda_caption || '',
    estilo: { preset: 'autoridade' },
  };

  // 3) Persiste
  const { data: row, error } = await supabase
    .from('conteudos')
    .insert({
      user_id: user.id,
      agente: 'ig-carrossel',
      titulo: output.tema_resumido,
      input: inputPrompt,
      output,
      status: 'rascunho',
    })
    .select('id')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: row.id, output });
}

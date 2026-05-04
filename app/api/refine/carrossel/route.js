import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askClaude } from '@/lib/ai/claude';
import { generateImage } from '@/lib/ai/gemini';
import { CARROSSEL_REFINE_SYSTEM, buildCarrosselRefinePrompt } from '@/lib/ai/prompts/carrossel';

export const maxDuration = 60;

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  const { conteudoId, cardNumero, instrucao, regenerarImagem } = await req.json();

  const { data: row, error } = await supabase
    .from('conteudos').select('*').eq('id', conteudoId).eq('user_id', user.id).single();
  if (error || !row) return NextResponse.json({ error: 'Conteúdo não encontrado.' }, { status: 404 });

  const cards = row.output?.cards || [];
  const idx = cards.findIndex(c => c.numero === cardNumero);
  if (idx < 0) return NextResponse.json({ error: 'Card não encontrado.' }, { status: 404 });

  let novoCard = cards[idx];

  if (instrucao) {
    try {
      novoCard = await askClaude({
        system: CARROSSEL_REFINE_SYSTEM,
        user: buildCarrosselRefinePrompt({
          card: cards[idx],
          instrucao,
          contextoTema: row.output?.tema_resumido || '',
        }),
        maxTokens: 1024,
        json: true,
      });
    } catch (e) {
      return NextResponse.json({ error: 'Claude falhou: ' + e.message }, { status: 500 });
    }
  }

  if (regenerarImagem && novoCard.tipo === 'foto' && novoCard.prompt_visual) {
    try {
      const { dataUrl } = await generateImage(
        `Imagem fotográfica realista, qualidade editorial, vertical 4:5, alto contraste, mercado imobiliário brasileiro: ${novoCard.prompt_visual}`
      );
      novoCard.imagem = dataUrl;
    } catch (e) {
      console.error('[refine] gemini falhou', e.message);
    }
  } else {
    // preserva imagem antiga se não regenerar
    novoCard.imagem = cards[idx].imagem;
  }

  cards[idx] = novoCard;
  const novoOutput = { ...row.output, cards };

  await supabase.from('conteudos')
    .update({ output: novoOutput, updated_at: new Date().toISOString() })
    .eq('id', conteudoId).eq('user_id', user.id);

  return NextResponse.json({ card: novoCard });
}

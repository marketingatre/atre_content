import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askClaude } from '@/lib/ai/claude';
import { AGENTES, buildAgenteRefinePrompt } from '@/lib/ai/prompts/agentes';

export const maxDuration = 60;

export async function POST(req, { params }) {
  const { slug } = await params;
  if (!AGENTES[slug]) return NextResponse.json({ error: 'Agente desconhecido' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  const { conteudoId, sugestaoIndex, instrucao } = await req.json();
  const { data: row, error } = await supabase.from('conteudos').select('*').eq('id', conteudoId).eq('user_id', user.id).single();
  if (error || !row) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });

  const sugestoes = row.output?.sugestoes || [];
  if (!sugestoes[sugestaoIndex]) return NextResponse.json({ error: 'Sugestão inválida' }, { status: 400 });

  let nova;
  try {
    nova = await askClaude({
      system: AGENTES[slug].system,
      user: buildAgenteRefinePrompt({ slug, sugestao: sugestoes[sugestaoIndex], instrucao }),
      maxTokens: 1500,
      json: true,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Falha: ' + e.message }, { status: 500 });
  }

  // Claude pode retornar {sugestao:{...}} ou direto o objeto
  const novaSug = nova?.sugestao || nova;
  sugestoes[sugestaoIndex] = novaSug;
  await supabase.from('conteudos').update({
    output: { ...row.output, sugestoes },
    updated_at: new Date().toISOString(),
  }).eq('id', conteudoId).eq('user_id', user.id);

  return NextResponse.json({ sugestao: novaSug });
}

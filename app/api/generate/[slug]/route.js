import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askClaude } from '@/lib/ai/claude';
import { AGENTES, buildAgenteUserPrompt } from '@/lib/ai/prompts/agentes';

export const maxDuration = 60;

export async function POST(req, { params }) {
  const { slug } = await params;
  if (!AGENTES[slug]) return NextResponse.json({ error: 'Agente desconhecido' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  const { input, contexto } = await req.json();
  if (!input?.trim()) return NextResponse.json({ error: 'Input obrigatório' }, { status: 400 });

  const { data: diag } = await supabase.from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();

  let resultado;
  try {
    resultado = await askClaude({
      system: AGENTES[slug].system,
      user: buildAgenteUserPrompt({
        slug,
        input: input + (contexto ? `\n\nContexto adicional: ${contexto}` : ''),
        icp: diag?.icp_sugerido,
        objetivo: diag?.objetivo,
      }),
      maxTokens: 3000,
      json: true,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Falha: ' + e.message }, { status: 500 });
  }

  const { data: row, error } = await supabase
    .from('conteudos')
    .insert({
      user_id: user.id,
      agente: slug,
      titulo: input.slice(0, 120),
      input,
      output: resultado,
      status: 'rascunho',
    })
    .select('id')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: row.id, output: resultado });
}

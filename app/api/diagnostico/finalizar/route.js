import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askClaude } from '@/lib/ai/claude';
import { DIAGNOSTICO_ICP_SYSTEM, buildIcpUserPrompt } from '@/lib/ai/prompts/diagnostico';

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  const { data: diag, error: errLoad } = await supabase
    .from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();
  if (errLoad || !diag) {
    return NextResponse.json({ error: 'Diagnóstico não encontrado.' }, { status: 400 });
  }

  let icp = diag.icp_sugerido;

  // Gera ICP via Opus se a chave estiver configurada
  if (process.env.ANTHROPIC_API_KEY && !icp) {
    try {
      icp = await askClaude({
        system: DIAGNOSTICO_ICP_SYSTEM,
        user: buildIcpUserPrompt({
          urls: diag.urls,
          respostas: diag.respostas,
          objetivo: diag.objetivo,
          objetivoTags: diag.objetivo_tags,
        }),
        maxTokens: 600,
      });
    } catch (e) {
      console.error('[finalizar] erro Claude', e.message);
      icp = 'ICP padrão ATrinca: corretores, empresários, profissionais e líderes do mercado imobiliário que buscam autoridade e leads qualificados via redes sociais.';
    }
  }

  if (!icp) {
    icp = 'ICP padrão ATrinca: corretores, empresários, profissionais e líderes do mercado imobiliário que buscam autoridade e leads qualificados via redes sociais.';
  }

  const { error: errUpd } = await supabase
    .from('diagnosticos')
    .update({
      icp_sugerido: icp,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  if (errUpd) return NextResponse.json({ error: errUpd.message }, { status: 500 });
  return NextResponse.json({ ok: true, icp });
}

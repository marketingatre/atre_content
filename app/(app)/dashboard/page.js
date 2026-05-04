import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { AGENTES_LISTA } from '@/lib/agentes-config';
import { Sparkles, Target, TrendingUp, ArrowRight } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const { data: diag } = await supabase.from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();
  const { data: metricas } = await supabase.from('metricas').select('*').eq('user_id', user.id);
  const { data: ultimos } = await supabase
    .from('conteudos').select('id,agente,titulo,created_at,status')
    .eq('user_id', user.id).order('created_at', { ascending: false }).limit(6);

  const totalSeguidores = (metricas || []).reduce((s, m) => s + (m.seguidores || 0), 0);
  const engajamentoMedio = (metricas || []).length
    ? ((metricas.reduce((s, m) => s + Number(m.engajamento || 0), 0) / metricas.length).toFixed(1) + '%')
    : '—';
  const postsMes = (metricas || []).reduce((s, m) => s + (m.posts_mes || 0), 0);

  const grupos = ['Instagram', 'YouTube', 'LinkedIn'];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="text-sm text-navy-400">Olá{profile?.nome ? `, ${profile.nome}` : ''}.</div>
        <h1 className="text-3xl font-bold text-navy">O que vamos criar hoje?</h1>
      </div>

      {/* Cards superiores */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-navy-400 text-xs uppercase tracking-wider font-bold mb-3">
            <TrendingUp size={14}/> Métricas consolidadas
          </div>
          <div className="space-y-2">
            <div className="flex justify-between"><span className="text-sm text-navy-600">Seguidores</span><span className="font-semibold text-navy">{totalSeguidores.toLocaleString('pt-BR') || '—'}</span></div>
            <div className="flex justify-between"><span className="text-sm text-navy-600">Engajamento</span><span className="font-semibold text-navy">{engajamentoMedio}</span></div>
            <div className="flex justify-between"><span className="text-sm text-navy-600">Posts no mês</span><span className="font-semibold text-navy">{postsMes || '—'}</span></div>
          </div>
          <div className="text-[11px] text-navy-300 mt-3">* Adicione métricas em Conta → Métricas (em breve, sync automático)</div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-navy-400 text-xs uppercase tracking-wider font-bold mb-3">
            <Target size={14}/> Seu objetivo
          </div>
          <div className="text-sm text-navy-700 leading-relaxed">{diag?.objetivo || '—'}</div>
          {diag?.objetivo_tags?.length ? (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {diag.objetivo_tags.map(t => (
                <span key={t} className="text-[11px] bg-peach-100 text-navy-700 px-2 py-0.5 rounded-full">{t}</span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="card p-6 bg-gradient-to-br from-navy to-navy-700 text-white border-navy">
          <div className="flex items-center gap-2 text-peach-200 text-xs uppercase tracking-wider font-bold mb-3">
            <Sparkles size={14}/> ICP sugerido
          </div>
          <div className="text-sm leading-relaxed text-navy-50 whitespace-pre-line">
            {diag?.icp_sugerido || 'Definindo seu ICP...'}
          </div>
        </div>
      </div>

      {/* Últimos conteúdos */}
      {ultimos?.length ? (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-navy mb-3">Últimos conteúdos</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {ultimos.map(c => (
              <Link key={c.id} href={`/agentes/${c.agente}/${c.id}`} className="card p-4 hover:shadow-elevated transition">
                <div className="text-[11px] uppercase tracking-wider text-navy-400 font-bold">{c.agente}</div>
                <div className="text-sm font-medium text-navy mt-1 line-clamp-2">{c.titulo || '(sem título)'}</div>
                <div className="text-xs text-navy-300 mt-2">{new Date(c.created_at).toLocaleDateString('pt-BR')}</div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Grid de agentes */}
      <section>
        <h2 className="text-lg font-semibold text-navy mb-3">Escolha um agente</h2>
        {grupos.map(g => (
          <div key={g} className="mb-6">
            <div className="text-xs uppercase tracking-wider text-navy-400 font-bold mb-2">{g}</div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {AGENTES_LISTA.filter(a => a.rede === g).map(a => {
                const Icon = a.icon;
                return (
                  <Link key={a.slug} href={`/agentes/${a.slug}`}
                    className={`card p-5 hover:shadow-elevated transition group relative ${a.destaque ? 'ring-2 ring-peach-300' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${a.destaque ? 'bg-peach text-navy' : 'bg-navy-50 text-navy'}`}>
                        <Icon size={18}/>
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-navy group-hover:text-navy-700">{a.nome}</div>
                        <div className="text-xs text-navy-400 mt-0.5">{a.desc}</div>
                      </div>
                      <ArrowRight size={16} className="text-navy-300 group-hover:text-navy-700 transition"/>
                    </div>
                    {a.destaque && (
                      <div className="absolute -top-2 right-4 text-[10px] uppercase tracking-wider font-bold bg-peach text-navy px-2 py-0.5 rounded-full">
                        Destaque
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

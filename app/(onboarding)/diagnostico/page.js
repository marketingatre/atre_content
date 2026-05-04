'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PERGUNTAS, OBJETIVO_TAGS } from '@/lib/diagnostico-config';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';

export default function DiagnosticoPage() {
  const router = useRouter();
  const supabase = createClient();
  const [etapa, setEtapa] = useState(1);
  const [urls, setUrls] = useState({ instagram: '', youtube: '', linkedin: '', tiktok: '' });
  const [respostas, setRespostas] = useState({});
  const [objetivo, setObjetivo] = useState('');
  const [objetivoTags, setObjetivoTags] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    // tenta carregar diagnóstico parcial
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();
      if (data) {
        setUrls(data.urls || {});
        setRespostas(data.respostas || {});
        setObjetivo(data.objetivo || '');
        setObjetivoTags(data.objetivo_tags || []);
      }
    })();
  }, []);

  function setResposta(id, valor) {
    setRespostas((r) => ({ ...r, [id]: valor }));
  }

  function toggleMulti(id, opcao) {
    setRespostas((r) => {
      const atual = r[id] || [];
      return { ...r, [id]: atual.includes(opcao) ? atual.filter(x => x !== opcao) : [...atual, opcao] };
    });
  }

  function toggleTag(tag) {
    setObjetivoTags((t) => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag]);
  }

  async function salvarParcial() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('diagnosticos').upsert({
      user_id: user.id,
      urls,
      respostas,
      objetivo,
      objetivo_tags: objetivoTags,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
  }

  async function avancar() {
    setErro('');
    if (etapa === 1) {
      const algumaUrl = Object.values(urls).some(v => v && v.trim());
      if (!algumaUrl) { setErro('Informe pelo menos uma URL.'); return; }
    }
    if (etapa === 2) {
      const faltando = PERGUNTAS.filter(p => {
        const v = respostas[p.id];
        if (p.tipo === 'multi') return !v || v.length === 0;
        return !v || (typeof v === 'string' && !v.trim());
      });
      if (faltando.length) { setErro(`Responda todas as perguntas (faltam ${faltando.length}).`); return; }
    }
    await salvarParcial();
    setEtapa((e) => Math.min(3, e + 1));
  }

  async function finalizar() {
    setErro('');
    if (!objetivo.trim()) { setErro('Descreva seu objetivo.'); return; }
    setSalvando(true);
    try {
      await salvarParcial();
      const res = await fetch('/api/diagnostico/finalizar', { method: 'POST' });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Falha ao finalizar diagnóstico.');
      }
      router.push('/dashboard');
      router.refresh();
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  const passos = ['URLs das redes', 'Sobre você', 'Seu objetivo'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-50 to-peach-50 p-6">
      <div className="max-w-3xl mx-auto py-8">
        <div className="text-center mb-8">
          <div className="text-2xl font-bold text-navy">Diagnóstico inicial</div>
          <div className="text-navy-400 text-sm mt-1">Faremos isso uma única vez para calibrar seus agentes.</div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {passos.map((p, i) => {
            const n = i + 1;
            const ativo = etapa === n;
            const concluido = etapa > n;
            return (
              <div key={n} className="flex items-center">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                  ativo ? 'bg-navy text-white' : concluido ? 'bg-peach text-navy' : 'bg-white text-navy-300 border border-navy-100'
                }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    ativo ? 'bg-white text-navy' : concluido ? 'bg-navy text-white' : 'bg-navy-50'
                  }`}>
                    {concluido ? <Check size={14}/> : n}
                  </div>
                  {p}
                </div>
                {n < 3 && <ChevronRight className="text-navy-200 mx-1" size={16}/>}
              </div>
            );
          })}
        </div>

        <div className="card p-8">
          {etapa === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-navy">Suas redes sociais</h2>
                <p className="text-navy-400 text-sm">Cole as URLs dos perfis. Pelo menos uma é obrigatória.</p>
              </div>
              {[
                { k: 'instagram', label: 'Instagram', ph: 'https://instagram.com/seuhandle' },
                { k: 'youtube', label: 'YouTube', ph: 'https://youtube.com/@seucanal' },
                { k: 'linkedin', label: 'LinkedIn', ph: 'https://linkedin.com/in/seuperfil' },
                { k: 'tiktok', label: 'TikTok', ph: 'https://tiktok.com/@seuhandle' },
              ].map(({k, label, ph}) => (
                <div key={k}>
                  <label className="label">{label}</label>
                  <input className="input" value={urls[k] || ''} onChange={(e)=>setUrls(u => ({...u, [k]: e.target.value}))} placeholder={ph} />
                </div>
              ))}
            </div>
          )}

          {etapa === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-navy">Conte sobre você</h2>
                <p className="text-navy-400 text-sm">10 perguntas rápidas. Quanto melhor a resposta, melhores os conteúdos.</p>
              </div>
              {PERGUNTAS.map((p) => (
                <div key={p.id}>
                  <label className="label">{p.label}</label>
                  {p.tipo === 'text' && (
                    <input className="input" value={respostas[p.id] || ''} onChange={(e)=>setResposta(p.id, e.target.value)} placeholder={p.placeholder} />
                  )}
                  {p.tipo === 'select' && (
                    <div className="flex flex-wrap gap-2">
                      {p.opcoes.map(op => (
                        <button key={op} type="button" onClick={()=>setResposta(p.id, op)}
                          className={`px-3 py-1.5 rounded-full text-sm border transition ${
                            respostas[p.id] === op
                              ? 'bg-navy text-white border-navy'
                              : 'bg-white text-navy-700 border-navy-100 hover:bg-navy-50'
                          }`}>
                          {op}
                        </button>
                      ))}
                    </div>
                  )}
                  {p.tipo === 'multi' && (
                    <div className="flex flex-wrap gap-2">
                      {p.opcoes.map(op => {
                        const sel = (respostas[p.id] || []).includes(op);
                        return (
                          <button key={op} type="button" onClick={()=>toggleMulti(p.id, op)}
                            className={`px-3 py-1.5 rounded-full text-sm border transition ${
                              sel ? 'bg-peach text-navy border-peach-400' : 'bg-white text-navy-700 border-navy-100 hover:bg-navy-50'
                            }`}>
                            {op}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {etapa === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-navy">Qual seu objetivo principal?</h2>
                <p className="text-navy-400 text-sm">Selecione tags + descreva em poucas linhas.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {OBJETIVO_TAGS.map(t => (
                  <button key={t} type="button" onClick={()=>toggleTag(t)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                      objetivoTags.includes(t) ? 'bg-navy text-white border-navy' : 'bg-white text-navy-700 border-navy-100 hover:bg-navy-50'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
              <div>
                <label className="label">Descreva seu objetivo nas redes</label>
                <textarea className="input min-h-[120px]" value={objetivo} onChange={(e)=>setObjetivo(e.target.value)} placeholder="Ex: virar referência em alto padrão na zona sul, gerar 10 leads qualificados/semana, etc." />
              </div>
              <div className="text-xs text-navy-400">
                Após salvar, geramos seu ICP automaticamente. Pode levar 5-10 segundos.
              </div>
            </div>
          )}

          {erro && <div className="mt-4 text-sm text-red-600">{erro}</div>}

          <div className="flex justify-between mt-8">
            <button type="button" disabled={etapa === 1} onClick={()=>setEtapa(e=>Math.max(1,e-1))} className="btn-secondary disabled:opacity-30">
              <ChevronLeft size={18}/> Voltar
            </button>
            {etapa < 3 ? (
              <button type="button" onClick={avancar} className="btn-primary">
                Avançar <ChevronRight size={18}/>
              </button>
            ) : (
              <button type="button" onClick={finalizar} disabled={salvando} className="btn-primary">
                {salvando ? 'Gerando ICP…' : 'Finalizar diagnóstico'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Sparkles, Loader2, RefreshCw, Copy, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getAgenteBySlug } from '@/lib/agentes-config';

export default function AgentePage({ slug }) {
  const router = useRouter();
  const supabase = createClient();
  const meta = getAgenteBySlug(slug);
  const [input, setInput] = useState('');
  const [contexto, setContexto] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [conteudoId, setConteudoId] = useState(null);
  const [sugestoes, setSugestoes] = useState([]);
  const [erro, setErro] = useState('');
  const [refining, setRefining] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [copiado, setCopiado] = useState(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('conteudos')
        .select('id,titulo,created_at,output')
        .eq('user_id', user.id).eq('agente', slug)
        .order('created_at', { ascending: false }).limit(8);
      setHistorico(data || []);
    })();
  }, [slug]);

  async function gerar() {
    setErro('');
    if (!input.trim()) { setErro('Digite uma ideia, tema ou título.'); return; }
    setCarregando(true);
    try {
      const res = await fetch(`/api/generate/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, contexto }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Falha');
      setConteudoId(j.id);
      setSugestoes(j.output?.sugestoes || []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  async function refinarSugestao(i, instrucao) {
    setRefining(i);
    try {
      const res = await fetch(`/api/refine/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conteudoId, sugestaoIndex: i, instrucao }),
      });
      const j = await res.json();
      if (res.ok) {
        const novas = [...sugestoes];
        novas[i] = j.sugestao;
        setSugestoes(novas);
      } else alert(j.error);
    } finally {
      setRefining(null);
    }
  }

  function copiar(texto, key) {
    navigator.clipboard.writeText(texto);
    setCopiado(key);
    setTimeout(() => setCopiado(null), 1500);
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link href="/dashboard" className="text-navy-400 hover:text-navy text-sm flex items-center gap-1">
          <ArrowLeft size={14}/> Dashboard
        </Link>
        <div className="mt-2 flex items-center gap-2 text-navy-400 text-sm">{meta?.rede} → {meta?.nome}</div>
        <h1 className="text-3xl font-bold text-navy mt-1">{meta?.nome}</h1>
        <p className="text-navy-500 mt-1">{meta?.desc}</p>
      </div>

      <div className="card p-6 mb-6">
        <label className="label">Qual a ideia, tema ou título?</label>
        <textarea className="input min-h-[100px]" value={input} onChange={(e)=>setInput(e.target.value)}
          placeholder="Descreva o que quer comunicar. Quanto mais contexto, melhor."/>
        <div className="mt-3">
          <label className="label">Contexto adicional (opcional)</label>
          <input className="input" value={contexto} onChange={(e)=>setContexto(e.target.value)}
            placeholder="Ex: tom mais técnico, focar em alto padrão, evitar jargões..."/>
        </div>
        {erro && <div className="text-sm text-red-600 mt-2">{erro}</div>}
        <div className="mt-4">
          <button onClick={gerar} disabled={carregando} className="btn-primary">
            {carregando ? <><Loader2 size={16} className="animate-spin"/> Gerando…</> : <><Sparkles size={16}/> Gerar sugestões</>}
          </button>
        </div>
      </div>

      {sugestoes.length > 0 && (
        <section className="space-y-3 mb-8">
          <h2 className="text-lg font-semibold text-navy">Sugestões</h2>
          {sugestoes.map((s, i) => (
            <SugestaoCard key={i} sug={s} agente={slug} onRefine={(instr) => refinarSugestao(i, instr)} refining={refining === i}
              onCopy={(t)=>copiar(t, `${i}`)} copiado={copiado === `${i}`}/>
          ))}
        </section>
      )}

      {historico.length > 0 && sugestoes.length === 0 && (
        <section>
          <h2 className="text-lg font-semibold text-navy mb-3">Seus conteúdos anteriores</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {historico.map(h => (
              <button key={h.id} onClick={()=>{setConteudoId(h.id); setSugestoes(h.output?.sugestoes || []); setInput(h.titulo || '');}}
                className="card p-4 text-left hover:shadow-elevated transition">
                <div className="text-sm font-medium text-navy line-clamp-2">{h.titulo}</div>
                <div className="text-xs text-navy-400 mt-1">{new Date(h.created_at).toLocaleDateString('pt-BR')}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SugestaoCard({ sug, agente, onRefine, refining, onCopy, copiado }) {
  const [instr, setInstr] = useState('');
  const textoCopia = formatarParaCopia(sug, agente);

  return (
    <div className="card p-5">
      {sug?.titulo && <div className="text-sm font-bold text-navy mb-2">{sug.titulo}</div>}
      <SugestaoRender sug={sug} agente={agente}/>

      <div className="mt-4 pt-3 border-t border-navy-100 flex items-center gap-2">
        <input className="input flex-1 text-sm" placeholder="Direcione: 'mais curto', 'mais técnico', 'troque o exemplo'..."
          value={instr} onChange={(e)=>setInstr(e.target.value)} disabled={refining}/>
        <button disabled={refining || !instr.trim()} onClick={() => { onRefine(instr); setInstr(''); }} className="btn-primary">
          {refining ? <Loader2 size={14} className="animate-spin"/> : <RefreshCw size={14}/>}
        </button>
        <button onClick={()=>onCopy(textoCopia)} className="btn-secondary">
          {copiado ? <Check size={14}/> : <Copy size={14}/>}
        </button>
      </div>
    </div>
  );
}

function SugestaoRender({ sug, agente }) {
  // Renderização específica por agente
  if (agente === 'ig-bio') {
    return <pre className="text-sm text-navy-700 whitespace-pre-wrap font-sans bg-navy-50 p-3 rounded-lg">{sug.texto}</pre>;
  }
  if (agente === 'ig-stories') {
    return (
      <div className="space-y-2">
        {(sug.telas || []).map((t, i) => (
          <div key={i} className="border-l-2 border-peach-300 pl-3 py-1 text-sm">
            <div className="font-semibold text-navy">{i+1}. {t.tipo}: {t.titulo}</div>
            <div className="text-navy-600">{t.descricao}</div>
            {t.fala && <div className="text-navy-500 italic mt-1">"{t.fala}"</div>}
          </div>
        ))}
      </div>
    );
  }
  if (agente === 'ig-roteiro') {
    return (
      <div className="text-sm space-y-2">
        <div className="text-xs text-navy-400">Duração: {sug.duracao}</div>
        <div><b>Hook:</b> {sug.hook}</div>
        <div className="space-y-1">
          {(sug.cenas || []).map((c, i) => (
            <div key={i} className="bg-navy-50 p-2 rounded">
              <div className="text-xs text-navy-400">{c.tempo}</div>
              <div><b>Fala:</b> {c.fala}</div>
              <div><b>Ação:</b> {c.acao}</div>
              {c.texto_tela && <div><b>Texto na tela:</b> {c.texto_tela}</div>}
            </div>
          ))}
        </div>
        <div><b>CTA:</b> {sug.cta}</div>
      </div>
    );
  }
  if (agente === 'ig-legendas') {
    return (
      <div className="text-sm space-y-2">
        <div className="bg-navy-50 p-3 rounded font-semibold text-navy">{sug.gancho}</div>
        <pre className="whitespace-pre-wrap font-sans text-navy-700">{sug.corpo}</pre>
        <div className="text-navy-700"><b>CTA:</b> {sug.cta}</div>
        <div className="flex flex-wrap gap-1">
          {(sug.hashtags || []).map((h, i) => <span key={i} className="text-xs text-peach-700 bg-peach-50 px-2 py-0.5 rounded">{h}</span>)}
        </div>
      </div>
    );
  }
  if (agente === 'yt-titulos') {
    return (
      <div className="space-y-2 text-sm">
        <div className="text-lg font-bold text-navy">{sug.titulo}</div>
        <div className="flex gap-3 text-xs text-navy-400">
          <span>{sug.caracteres} caracteres</span>
          <span>· Fórmula: {sug.formula}</span>
        </div>
        <div className="text-navy-600 italic">{sug.justificativa}</div>
      </div>
    );
  }
  if (agente === 'yt-thumb') {
    return (
      <div className="space-y-2 text-sm">
        <div className="bg-navy text-white p-4 rounded text-center font-black text-2xl">{sug.texto_thumb}</div>
        <div><b>Cena:</b> {sug.cena}</div>
        <div><b>Paleta:</b> {sug.paleta}</div>
        <div><b>Elementos:</b> {sug.elementos}</div>
        <div className="text-navy-500 italic">{sug.justificativa}</div>
      </div>
    );
  }
  if (agente === 'yt-descricao') {
    return (
      <div className="text-sm space-y-2">
        <pre className="whitespace-pre-wrap font-sans text-navy-700 bg-navy-50 p-3 rounded">{sug.descricao_completa}</pre>
        <div>
          <b>Palavras-chave:</b> {(sug.palavras_chave || []).join(', ')}
        </div>
        <div className="flex flex-wrap gap-1">
          {(sug.hashtags || []).map((h, i) => <span key={i} className="text-xs text-peach-700 bg-peach-50 px-2 py-0.5 rounded">{h}</span>)}
        </div>
      </div>
    );
  }
  if (agente === 'li-newsletter') {
    return (
      <div className="text-sm space-y-3">
        <div className="text-lg font-bold text-navy">{sug.titulo}</div>
        <div className="text-navy-500">{sug.subtitulo}</div>
        <div><b>Introdução:</b> {sug.introducao}</div>
        {(sug.secoes || []).map((s, i) => (
          <div key={i} className="border-l-2 border-peach-300 pl-3">
            <div className="font-semibold text-navy">{s.h2}</div>
            <pre className="whitespace-pre-wrap font-sans text-navy-700 text-sm">{s.corpo}</pre>
          </div>
        ))}
        <div><b>Conclusão:</b> {sug.conclusao}</div>
        <div><b>CTA:</b> {sug.cta}</div>
      </div>
    );
  }
  return <pre className="text-xs text-navy-700 whitespace-pre-wrap">{JSON.stringify(sug, null, 2)}</pre>;
}

function formatarParaCopia(sug, agente) {
  if (!sug) return '';
  if (agente === 'ig-bio') return sug.texto || '';
  if (agente === 'ig-legendas') {
    return [sug.gancho, '', sug.corpo, '', sug.cta, '', (sug.hashtags || []).join(' ')].filter(Boolean).join('\n');
  }
  if (agente === 'yt-titulos') return sug.titulo || '';
  if (agente === 'yt-descricao') return sug.descricao_completa || '';
  if (agente === 'li-newsletter') {
    const partes = [sug.titulo, sug.subtitulo, '', sug.introducao, ''];
    (sug.secoes || []).forEach(s => { partes.push(s.h2, s.corpo, ''); });
    partes.push(sug.conclusao, '', sug.cta);
    return partes.filter(Boolean).join('\n');
  }
  return JSON.stringify(sug, null, 2);
}

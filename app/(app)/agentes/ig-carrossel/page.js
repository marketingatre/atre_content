'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, Loader2, Layers, Image as ImageIcon } from 'lucide-react';

export default function CarrosselInputPage() {
  const router = useRouter();
  const supabase = createClient();
  const [tema, setTema] = useState('');
  const [tom, setTom] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [historico, setHistorico] = useState([]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('conteudos')
        .select('id,titulo,created_at,output')
        .eq('user_id', user.id).eq('agente', 'ig-carrossel')
        .order('created_at', { ascending: false }).limit(8);
      setHistorico(data || []);
    })();
  }, []);

  async function gerar() {
    setErro('');
    if (!tema.trim()) { setErro('Digite uma ideia ou tema.'); return; }
    setCarregando(true);
    try {
      const res = await fetch('/api/generate/carrossel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tema, tom }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Falha ao gerar.');
      router.push(`/agentes/ig-carrossel/${j.id}`);
    } catch (e) {
      setErro(e.message);
      setCarregando(false);
    }
  }

  const tons = ['Educativo', 'Provocador', 'Inspirador', 'Técnico', 'Contra-intuitivo'];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-navy-400 text-sm">
          <Layers size={16}/> Instagram → Carrossel
        </div>
        <h1 className="text-3xl font-bold text-navy mt-1">Agente de Carrossel</h1>
        <p className="text-navy-500 mt-2">Gera 9 cards no padrão ATrinca: hook, contexto, problema, solução, aplicação técnica, oferta e CTA.</p>
      </div>

      <div className="card p-6 mb-6">
        <label className="label">Qual a ideia, tema ou notícia?</label>
        <textarea
          value={tema}
          onChange={(e)=>setTema(e.target.value)}
          className="input min-h-[120px]"
          placeholder="Ex: A queda da Selic e o impacto no financiamento imobiliário em 2026..."
        />
        <div className="mt-4">
          <label className="label">Tom (opcional)</label>
          <div className="flex flex-wrap gap-2">
            {tons.map(t => (
              <button key={t} type="button" onClick={()=>setTom(tom === t ? '' : t)}
                className={`px-3 py-1.5 rounded-full text-sm border transition ${
                  tom === t ? 'bg-navy text-white border-navy' : 'bg-white text-navy-700 border-navy-100 hover:bg-navy-50'
                }`}>{t}</button>
            ))}
          </div>
        </div>
        {erro && <div className="text-sm text-red-600 mt-3">{erro}</div>}
        <div className="mt-5 flex gap-3">
          <button onClick={gerar} disabled={carregando} className="btn-primary">
            {carregando ? <><Loader2 size={16} className="animate-spin"/> Gerando 9 cards...</> : <><Sparkles size={16}/> Gerar carrossel</>}
          </button>
          <Link href="/dashboard" className="btn-secondary">Voltar</Link>
        </div>
        {carregando && (
          <div className="mt-4 text-xs text-navy-400">
            Texto via Claude Opus + imagens via Gemini. Pode levar 30-60s.
          </div>
        )}
      </div>

      {historico.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-navy mb-3">Seus carrosséis</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {historico.map(h => (
              <Link key={h.id} href={`/agentes/ig-carrossel/${h.id}`} className="card p-4 hover:shadow-elevated transition">
                <div className="aspect-square bg-navy-50 rounded-lg flex items-center justify-center mb-3 overflow-hidden">
                  {h.output?.cards?.[0]?.imagem ? (
                    <img src={h.output.cards[0].imagem} alt="" className="w-full h-full object-cover"/>
                  ) : (
                    <ImageIcon size={28} className="text-navy-200"/>
                  )}
                </div>
                <div className="text-sm font-medium text-navy line-clamp-2">{h.titulo || h.output?.tema_resumido || '(sem título)'}</div>
                <div className="text-xs text-navy-400 mt-1">{new Date(h.created_at).toLocaleDateString('pt-BR')} · {h.output?.cards?.length || 0} cards</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

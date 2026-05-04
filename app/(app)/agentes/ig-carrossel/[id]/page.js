'use client';
import { useEffect, useState, useRef, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Save, Loader2, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import CardCanvas from '@/components/carrossel/card-canvas';
import CardEditor from '@/components/carrossel/card-editor';
import CardList from '@/components/carrossel/card-list';

export default function CarrosselEditorPage({ params }) {
  const { id } = use(params);
  const supabase = createClient();
  const [conteudo, setConteudo] = useState(null);
  const [atual, setAtual] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('conteudos').select('*').eq('id', id).maybeSingle();
      setConteudo(data);
    })();
  }, [id]);

  if (!conteudo) {
    return (
      <div className="p-8 flex items-center gap-2 text-navy-400">
        <Loader2 className="animate-spin" size={16}/> Carregando…
      </div>
    );
  }

  const cards = conteudo.output?.cards || [];
  const card = cards[atual];
  const presetKey = conteudo.output?.estilo?.preset || 'autoridade';

  function setOutput(novoOutput) {
    setConteudo(c => ({ ...c, output: novoOutput }));
  }

  function setCard(novoCard) {
    const novos = cards.map((c, i) => i === atual ? novoCard : c);
    setOutput({ ...conteudo.output, cards: novos });
  }

  function setPreset(k) {
    setOutput({ ...conteudo.output, estilo: { ...(conteudo.output?.estilo||{}), preset: k } });
  }

  function setLegenda(t) {
    setOutput({ ...conteudo.output, legenda: t });
  }

  function adicionarCard() {
    const novo = { numero: cards.length + 1, bloco: 'Novo', tipo: 'framework', titulo: 'NOVO CARD', subtitulo: '', corpo: [], prompt_visual: '' };
    const novos = [...cards, novo];
    setOutput({ ...conteudo.output, cards: novos });
    setAtual(novos.length - 1);
  }

  function removerCard(i) {
    if (!confirm('Remover este card?')) return;
    const novos = cards.filter((_, idx) => idx !== i).map((c, idx) => ({ ...c, numero: idx + 1 }));
    setOutput({ ...conteudo.output, cards: novos });
    setAtual(Math.min(atual, novos.length - 1));
  }

  async function salvar() {
    setSalvando(true);
    const res = await fetch(`/api/conteudos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: conteudo.titulo, output: conteudo.output, status: 'finalizado' }),
    });
    setSalvando(false);
    if (!res.ok) alert('Erro ao salvar.');
  }

  async function refineAtual({ instrucao, regenerarImagem }) {
    const res = await fetch('/api/refine/carrossel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conteudoId: id, cardNumero: card.numero, instrucao, regenerarImagem }),
    });
    const j = await res.json();
    if (!res.ok) { alert(j.error || 'Falha ao refinar'); return; }
    setCard(j.card);
  }

  async function exportarPng() {
    setExportando(true);
    try {
      const { toPng } = await import('html-to-image');
      // exporta todos os cards
      for (let i = 0; i < cards.length; i++) {
        const node = document.getElementById('export-card-' + i);
        if (!node) continue;
        const dataUrl = await toPng(node, { pixelRatio: 1, cacheBust: true });
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `carrossel-${i+1}.png`;
        a.click();
        await new Promise(r => setTimeout(r, 300));
      }
    } finally {
      setExportando(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-white border-b border-navy-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/agentes/ig-carrossel" className="text-navy-400 hover:text-navy flex items-center gap-1 text-sm">
            <ArrowLeft size={16}/> Voltar
          </Link>
          <input
            value={conteudo.titulo || ''}
            onChange={(e)=>setConteudo(c => ({ ...c, titulo: e.target.value }))}
            className="text-lg font-semibold text-navy bg-transparent border-none focus:outline-none focus:ring-0 max-w-md"
            placeholder="Título do carrossel"
          />
        </div>
        <div className="flex gap-2">
          <button onClick={exportarPng} disabled={exportando} className="btn-secondary">
            {exportando ? <Loader2 size={14} className="animate-spin"/> : <Download size={14}/>} Exportar PNG
          </button>
          <button onClick={salvar} disabled={salvando} className="btn-primary">
            {salvando ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Salvar
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12 gap-4 p-4 max-w-[1600px] mx-auto w-full">
        {/* Lista de cards */}
        <aside className="col-span-2 overflow-y-auto max-h-[calc(100vh-80px)] sticky top-[68px]">
          <CardList cards={cards} atualIndex={atual} onSelect={setAtual} onAdd={adicionarCard} onRemove={removerCard} presetKey={presetKey}/>
        </aside>

        {/* Preview central */}
        <section className="col-span-6 flex items-start justify-center">
          <div className="sticky top-[88px]">
            <div className="flex items-center justify-between mb-3">
              <button disabled={atual === 0} onClick={()=>setAtual(a=>Math.max(0,a-1))} className="btn-secondary">
                <ChevronLeft size={16}/>
              </button>
              <div className="text-sm text-navy-400">Card {atual+1} de {cards.length}</div>
              <button disabled={atual === cards.length-1} onClick={()=>setAtual(a=>Math.min(cards.length-1,a+1))} className="btn-secondary">
                <ChevronRight size={16}/>
              </button>
            </div>
            {/* Preview escalado para caber */}
            <div className="rounded-2xl overflow-hidden shadow-elevated mx-auto" style={{ width: 480, height: 600 }}>
              <div style={{ transform: 'scale(0.444)', transformOrigin: 'top left' }}>
                <CardCanvas ref={canvasRef} card={card} presetKey={presetKey} handle="atrinca.realestate"/>
              </div>
            </div>
          </div>
        </section>

        {/* Editor à direita */}
        <aside className="col-span-4 max-h-[calc(100vh-80px)] overflow-y-auto sticky top-[68px]">
          <CardEditor
            card={card}
            presetKey={presetKey}
            onCardChange={setCard}
            onPresetChange={setPreset}
            onRefine={refineAtual}
            onUploadImage={(url)=>setCard({...card, imagem: url})}
            legenda={conteudo.output?.legenda || ''}
            onLegendaChange={setLegenda}
          />
        </aside>
      </div>

      {/* Renders escondidos para export full-size */}
      <div style={{ position: 'fixed', left: -99999, top: 0 }}>
        {cards.map((c, i) => (
          <div key={i} id={`export-card-${i}`}>
            <CardCanvas card={c} presetKey={presetKey} handle="atrinca.realestate"/>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { RefreshCw, Loader2, Upload, Type, Image as ImgIcon, Palette, MessageSquare } from 'lucide-react';
import { PRESETS } from './style-presets';

export default function CardEditor({ card, presetKey, onCardChange, onPresetChange, onRefine, onUploadImage, legenda, onLegendaChange }) {
  const [aba, setAba] = useState('texto');
  const [instrucao, setInstrucao] = useState('');
  const [refining, setRefining] = useState(false);

  function update(field, valor) {
    onCardChange({ ...card, [field]: valor });
  }

  async function refinar(regenImg = false) {
    setRefining(true);
    try {
      await onRefine({ instrucao, regenerarImagem: regenImg });
      setInstrucao('');
    } finally {
      setRefining(false);
    }
  }

  function fileToDataUrl(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  async function uploadFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = await fileToDataUrl(f);
    onUploadImage(url);
  }

  return (
    <div className="card p-5">
      {/* abas */}
      <div className="flex border-b border-navy-100 -mx-5 -mt-5 px-5 mb-4">
        {[
          { id: 'texto', icon: Type, label: 'Texto' },
          { id: 'imagem', icon: ImgIcon, label: 'Imagem' },
          { id: 'estilo', icon: Palette, label: 'Estilo' },
          { id: 'legenda', icon: MessageSquare, label: 'Legenda' },
        ].map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} onClick={()=>setAba(t.id)}
              className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition ${
                aba === t.id ? 'border-navy text-navy' : 'border-transparent text-navy-400 hover:text-navy-700'
              }`}>
              <Icon size={14}/> {t.label}
            </button>
          );
        })}
      </div>

      {aba === 'texto' && (
        <div className="space-y-3">
          <div>
            <label className="label text-xs">Bloco</label>
            <input className="input" value={card.bloco || ''} onChange={(e)=>update('bloco', e.target.value)}/>
          </div>
          <div>
            <label className="label text-xs">Título</label>
            <textarea className="input min-h-[70px]" value={card.titulo || ''} onChange={(e)=>update('titulo', e.target.value)}/>
          </div>
          <div>
            <label className="label text-xs">Subtítulo</label>
            <textarea className="input min-h-[60px]" value={card.subtitulo || ''} onChange={(e)=>update('subtitulo', e.target.value)}/>
          </div>
          {card.corpo?.length > 0 && (
            <div>
              <label className="label text-xs">Bullets</label>
              <textarea className="input min-h-[100px]"
                value={(card.corpo || []).join('\n')}
                onChange={(e)=>update('corpo', e.target.value.split('\n').filter(Boolean))}
              />
              <div className="text-[11px] text-navy-400 mt-1">Um por linha.</div>
            </div>
          )}
        </div>
      )}

      {aba === 'imagem' && (
        <div className="space-y-3">
          {card.imagem ? (
            <div className="aspect-[4/5] rounded-xl overflow-hidden bg-navy-50 border border-navy-100">
              <img src={card.imagem} alt="" className="w-full h-full object-cover"/>
            </div>
          ) : (
            <div className="aspect-[4/5] rounded-xl bg-navy-50 border border-dashed border-navy-200 flex items-center justify-center text-navy-300 text-sm">
              Sem imagem
            </div>
          )}
          <label className="btn-secondary w-full cursor-pointer">
            <Upload size={14}/> Trocar imagem
            <input type="file" accept="image/*" className="hidden" onChange={uploadFile}/>
          </label>
          <button onClick={()=>refinar(true)} disabled={refining || !card.prompt_visual} className="btn-peach w-full">
            {refining ? <Loader2 size={14} className="animate-spin"/> : <RefreshCw size={14}/>}
            Regenerar imagem (Gemini)
          </button>
          {card.prompt_visual && (
            <div>
              <label className="label text-xs">Prompt visual (Gemini)</label>
              <textarea className="input min-h-[70px] text-xs" value={card.prompt_visual || ''} onChange={(e)=>update('prompt_visual', e.target.value)}/>
            </div>
          )}
        </div>
      )}

      {aba === 'estilo' && (
        <div className="space-y-3">
          <div>
            <label className="label text-xs">Preset de estilo</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PRESETS).map(([k, p]) => (
                <button key={k} onClick={()=>onPresetChange(k)}
                  className={`p-3 rounded-xl border-2 text-left transition ${presetKey === k ? 'border-navy' : 'border-navy-100 hover:border-navy-300'}`}>
                  <div className="w-full h-12 rounded-md mb-2" style={{ background: p.fundoCor }}>
                    <div className="h-full flex items-center justify-center font-bold text-sm" style={{ color: p.textoCor }}>Aa</div>
                  </div>
                  <div className="text-xs font-semibold text-navy">{p.nome}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label text-xs">Tipo do card</label>
            <select className="input" value={card.tipo} onChange={(e)=>update('tipo', e.target.value)}>
              <option value="foto">Foto</option>
              <option value="grafico">Gráfico</option>
              <option value="framework">Framework</option>
              <option value="print">Print</option>
              <option value="cta">CTA</option>
            </select>
          </div>
        </div>
      )}

      {aba === 'legenda' && (
        <div className="space-y-3">
          <div>
            <label className="label text-xs">Legenda do post (Instagram)</label>
            <textarea className="input min-h-[260px] text-sm" value={legenda || ''} onChange={(e)=>onLegendaChange(e.target.value)} placeholder="Legenda completa com gancho, corpo e hashtags..."/>
          </div>
          <div className="text-[11px] text-navy-400">Aplica-se ao post inteiro, não apenas a este card.</div>
        </div>
      )}

      {/* refine bar */}
      {aba !== 'legenda' && (
        <div className="mt-5 pt-4 border-t border-navy-100">
          <label className="label text-xs">Refinar este card com IA</label>
          <div className="flex gap-2">
            <input className="input flex-1 text-sm" placeholder="ex: deixe mais agressivo, troque o exemplo, encurte..."
              value={instrucao} onChange={(e)=>setInstrucao(e.target.value)} disabled={refining}/>
            <button onClick={()=>refinar(false)} disabled={refining || !instrucao.trim()} className="btn-primary">
              {refining ? <Loader2 size={14} className="animate-spin"/> : <RefreshCw size={14}/>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { getPreset } from './style-presets';

export default function CardList({ cards, atualIndex, onSelect, onAdd, onRemove, presetKey }) {
  const p = getPreset(presetKey);
  return (
    <div className="space-y-2">
      {cards.map((c, i) => {
        const ativo = i === atualIndex;
        return (
          <div key={c.numero + '-' + i} className={`relative group rounded-xl overflow-hidden cursor-pointer border-2 transition ${
            ativo ? 'border-navy shadow-elevated' : 'border-transparent hover:border-navy-200'
          }`}>
            <button onClick={()=>onSelect(i)} className="block w-full text-left">
              <div className="aspect-[4/5] relative" style={{ background: c.tipo==='foto' && c.imagem ? '#000' : p.fundoCor }}>
                {c.tipo === 'foto' && c.imagem && (
                  <img src={c.imagem} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70"/>
                )}
                <div className="absolute inset-0 flex flex-col justify-between p-2.5 text-white" style={{ color: p.textoCor }}>
                  <div className="text-[10px] font-bold opacity-80">#{c.numero}</div>
                  <div className="text-[11px] font-semibold leading-tight line-clamp-3" style={{ textShadow: c.tipo==='foto' ? '0 1px 4px rgba(0,0,0,.7)' : 'none' }}>
                    {c.titulo}
                  </div>
                </div>
              </div>
            </button>
            {cards.length > 1 && (
              <button onClick={(e)=>{e.stopPropagation(); onRemove(i);}} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded p-1 transition">
                <Trash2 size={10}/>
              </button>
            )}
          </div>
        );
      })}
      <button onClick={onAdd} className="w-full aspect-[4/5] border-2 border-dashed border-navy-200 rounded-xl flex items-center justify-center text-navy-400 hover:border-navy-400 hover:text-navy-700 transition">
        <Plus size={20}/>
      </button>
    </div>
  );
}

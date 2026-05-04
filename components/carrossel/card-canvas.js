'use client';
import { forwardRef } from 'react';
import { getPreset } from './style-presets';

// Renderização do card 1080x1350 (4:5 IG).
// Usado para preview e export.
const CardCanvas = forwardRef(function CardCanvas({ card, presetKey, handle = 'atrinca.realestate' }, ref) {
  const p = getPreset(presetKey);
  const isCta = card.tipo === 'cta';
  const tituloFontSize = card.numero === 1 ? '88px' : '72px';

  const containerStyle = {
    width: '1080px',
    height: '1350px',
    position: 'relative',
    fontFamily: p.fonte,
    background: card.tipo === 'foto' && card.imagem ? '#000' : p.fundoCor,
    color: p.textoCor,
    overflow: 'hidden',
    transform: 'scale(1)',
    transformOrigin: 'top left',
  };

  return (
    <div ref={ref} style={containerStyle}>
      {/* Imagem de fundo */}
      {card.tipo === 'foto' && card.imagem && (
        <>
          <img src={card.imagem} alt="" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }}/>
          <div style={{ position:'absolute', inset:0, background: p.overlayImg }}/>
        </>
      )}

      {/* Header com handle */}
      <div style={{ position:'absolute', top:48, left:48, right:48, display:'flex', alignItems:'center', gap:16 }}>
        <div style={{ width:44, height:44, borderRadius:'50%', background:p.accentCor, color:p.fundoCor, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800 }}>
          A
        </div>
        <div>
          <div style={{ fontSize:22, fontWeight:700, lineHeight:1 }}>ATrinca Real Estate</div>
          <div style={{ fontSize:18, opacity:0.7 }}>@{handle}</div>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div style={{
        position:'absolute',
        left:64, right:64,
        bottom: isCta ? '50%' : 96,
        transform: isCta ? 'translateY(50%)' : 'none',
        textAlign: isCta ? 'center' : 'left',
      }}>
        {card.bloco && card.numero !== 1 && (
          <div style={{
            display:'inline-block',
            padding:'8px 16px',
            background: p.accentCor,
            color: p.fundoCor,
            fontSize:18,
            fontWeight:700,
            textTransform:'uppercase',
            letterSpacing:'1.5px',
            borderRadius:8,
            marginBottom:24,
          }}>
            Card {card.numero} · {card.bloco}
          </div>
        )}

        <div style={{
          fontSize: tituloFontSize,
          fontWeight: p.tituloPeso,
          lineHeight: 1.05,
          letterSpacing: p.espacLetras,
          textTransform: p.tituloTransform,
          marginBottom: 24,
          textShadow: card.tipo === 'foto' ? '0 4px 24px rgba(0,0,0,0.5)' : 'none',
        }}>
          {card.titulo}
        </div>

        {card.subtitulo && (
          <div style={{ fontSize: 30, lineHeight: 1.3, opacity: 0.92, marginBottom: 16 }}>
            {card.subtitulo}
          </div>
        )}

        {card.corpo && card.corpo.length > 0 && (
          <ul style={{ fontSize: 26, lineHeight: 1.45, opacity: 0.9, marginTop: 24, paddingLeft: 0, listStyle:'none' }}>
            {card.corpo.map((b, i) => (
              <li key={i} style={{ marginBottom: 12, paddingLeft: 28, position:'relative' }}>
                <span style={{ position:'absolute', left:0, color: p.accentCor, fontWeight:800 }}>›</span>
                {b}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer paginação */}
      <div style={{ position:'absolute', bottom:48, left:64, right:64, display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:18, opacity:0.7 }}>
        <span>{card.numero}/9</span>
        <span style={{ textTransform:'uppercase', letterSpacing:'2px', fontWeight:600 }}>arraste →</span>
      </div>
    </div>
  );
});

export default CardCanvas;

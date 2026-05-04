// Presets de estilo para o card do carrossel.
// Cada preset define cores, fonte e tratamento visual.

export const PRESETS = {
  padrao: {
    nome: 'Padrão',
    fundoCor: '#17323D',
    textoCor: '#FFFFFF',
    accentCor: '#F4D9C1',
    fonte: '"Inter", system-ui, sans-serif',
    tituloPeso: 800,
    tituloTransform: 'none',
    espacLetras: '-0.5px',
    overlayImg: 'rgba(23, 50, 61, 0.55)',
  },
  autoridade: {
    nome: 'Autoridade',
    fundoCor: '#0F2128',
    textoCor: '#FFFFFF',
    accentCor: '#F4D9C1',
    fonte: '"Inter", system-ui, sans-serif',
    tituloPeso: 900,
    tituloTransform: 'uppercase',
    espacLetras: '-1px',
    overlayImg: 'linear-gradient(180deg, rgba(15,33,40,0.0) 30%, rgba(15,33,40,0.85) 100%)',
  },
  criativo: {
    nome: 'Criativo',
    fundoCor: '#F4D9C1',
    textoCor: '#17323D',
    accentCor: '#17323D',
    fonte: '"Inter", system-ui, sans-serif',
    tituloPeso: 800,
    tituloTransform: 'none',
    espacLetras: '-0.5px',
    overlayImg: 'rgba(244, 217, 193, 0.25)',
  },
  elegante: {
    nome: 'Elegante',
    fundoCor: '#FAFAF7',
    textoCor: '#17323D',
    accentCor: '#557A8A',
    fonte: 'Georgia, "Times New Roman", serif',
    tituloPeso: 600,
    tituloTransform: 'none',
    espacLetras: '0px',
    overlayImg: 'rgba(255,255,255,0.35)',
  },
};

export function getPreset(key) {
  return PRESETS[key] || PRESETS.autoridade;
}

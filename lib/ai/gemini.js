import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image-preview';

let _client = null;
function client() {
  if (!_client) _client = new GoogleGenerativeAI(apiKey);
  return _client;
}

/**
 * Gera imagem a partir de um prompt visual.
 * Retorna { dataUrl, mimeType } com base64 inline.
 * O modelo gemini-2.5-flash-image-preview retorna parts com inlineData (base64).
 */
export async function generateImage(prompt) {
  if (!apiKey) {
    // fallback: SVG placeholder com o prompt resumido
    const txt = prompt.slice(0, 80).replace(/[<>&]/g, '');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1350'>
      <defs><linearGradient id='g' x1='0' x2='0' y1='0' y2='1'>
        <stop offset='0%' stop-color='#17323D'/><stop offset='100%' stop-color='#3D6373'/>
      </linearGradient></defs>
      <rect width='1080' height='1350' fill='url(#g)'/>
      <text x='540' y='675' fill='#F4D9C1' font-size='42' text-anchor='middle' font-family='sans-serif'>${txt}</text>
    </svg>`;
    return {
      dataUrl: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
      mimeType: 'image/svg+xml',
      placeholder: true,
    };
  }

  try {
    const model = client().getGenerativeModel({ model: IMAGE_MODEL });
    const result = await model.generateContent([prompt]);
    const parts = result?.response?.candidates?.[0]?.content?.parts || [];
    for (const p of parts) {
      if (p.inlineData?.data) {
        const mime = p.inlineData.mimeType || 'image/png';
        return {
          dataUrl: `data:${mime};base64,${p.inlineData.data}`,
          mimeType: mime,
        };
      }
    }
    throw new Error('Gemini não retornou imagem.');
  } catch (e) {
    console.error('[gemini]', e.message);
    return generateImage('placeholder ' + prompt.slice(0, 60));
  }
}

// Catálogo dos agentes para sidebar e dashboard
import { Image, Film, Video, Layers, MessageSquare, Type, Sparkles, FileText, Newspaper } from 'lucide-react';

export const AGENTES_LISTA = [
  { rede: 'Instagram', slug: 'ig-bio', nome: 'Bio', desc: 'Bios magnéticas para o perfil', icon: Type },
  { rede: 'Instagram', slug: 'ig-stories', nome: 'Sequência de Stories', desc: 'Stories que prendem e convertem', icon: Image },
  { rede: 'Instagram', slug: 'ig-roteiro', nome: 'Roteiro de Vídeo', desc: 'Reels com gancho, dev, CTA', icon: Film },
  { rede: 'Instagram', slug: 'ig-carrossel', nome: 'Carrossel', desc: '9 cards prontos no padrão ATrinca', icon: Layers, destaque: true },
  { rede: 'Instagram', slug: 'ig-legendas', nome: 'Legendas', desc: 'Legendas com primeira linha forte', icon: MessageSquare },
  { rede: 'YouTube', slug: 'yt-titulos', nome: 'Títulos', desc: 'Títulos otimizados para CTR', icon: Sparkles },
  { rede: 'YouTube', slug: 'yt-thumb', nome: 'Thumbnail', desc: 'Conceitos de thumb para CTR alto', icon: Image },
  { rede: 'YouTube', slug: 'yt-descricao', nome: 'Descrição SEO', desc: 'Descrições com SEO + retenção', icon: FileText },
  { rede: 'LinkedIn', slug: 'li-newsletter', nome: 'Newsletter', desc: 'Newsletters densas para autoridade', icon: Newspaper },
];

export function getAgenteBySlug(slug) {
  return AGENTES_LISTA.find(a => a.slug === slug);
}

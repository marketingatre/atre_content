import './globals.css';

export const metadata = {
  title: 'ATrinca Agentes — Plataforma de Conteúdo',
  description: 'Agentes especializados de criação de conteúdo para o mercado imobiliário.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

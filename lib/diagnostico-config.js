export const PERGUNTAS = [
  {
    id: 'tempo_atuacao',
    label: 'Há quanto tempo você atua no mercado imobiliário?',
    tipo: 'select',
    opcoes: ['Menos de 1 ano', '1-3 anos', '3-5 anos', '5-10 anos', 'Mais de 10 anos'],
  },
  {
    id: 'nicho',
    label: 'Qual seu nicho principal?',
    tipo: 'select',
    opcoes: ['Alto padrão', 'Lançamentos', 'Locação', 'Comercial', 'Rural', 'Médio padrão', 'Outro'],
  },
  {
    id: 'regiao',
    label: 'Qual cidade/região você atende?',
    tipo: 'text',
    placeholder: 'Ex: São Paulo capital, zona sul',
  },
  {
    id: 'fechamentos_12m',
    label: 'Quantos imóveis você fechou nos últimos 12 meses?',
    tipo: 'select',
    opcoes: ['0-3', '4-10', '11-25', '26-50', '50+'],
  },
  {
    id: 'fonte_leads',
    label: 'Sua principal fonte de leads hoje?',
    tipo: 'select',
    opcoes: ['Indicação', 'Redes sociais', 'Portais imobiliários', 'Anúncios pagos', 'Carteira própria', 'Outros'],
  },
  {
    id: 'estrutura',
    label: 'Você tem equipe ou trabalha sozinho?',
    tipo: 'select',
    opcoes: ['Sozinho', 'Equipe pequena (2-5)', 'Equipe média (6-15)', 'Imobiliária / 15+'],
  },
  {
    id: 'ticket_medio',
    label: 'Qual o ticket médio dos seus negócios?',
    tipo: 'select',
    opcoes: ['Até R$ 500k', 'R$ 500k–1M', 'R$ 1M–3M', 'R$ 3M–10M', '+R$ 10M'],
  },
  {
    id: 'redes_ativas',
    label: 'Em quais redes você posta com regularidade?',
    tipo: 'multi',
    opcoes: ['Instagram', 'YouTube', 'LinkedIn', 'TikTok', 'Facebook', 'Nenhuma'],
  },
  {
    id: 'tempo_conteudo',
    label: 'Quanto tempo por semana você dedica a conteúdo?',
    tipo: 'select',
    opcoes: ['Menos de 1h', '1-3h', '3-5h', 'Mais de 5h'],
  },
  {
    id: 'maior_dificuldade',
    label: 'Qual sua maior dificuldade hoje em conteúdo?',
    tipo: 'select',
    opcoes: ['Falta de ideias', 'Edição', 'Regularidade', 'Conversão', 'Construir autoridade', 'Não sei o que postar'],
  },
];

export const OBJETIVO_TAGS = ['Autoridade', 'Leads', 'Captação', 'Vendas', 'Comunidade', 'Posicionamento'];

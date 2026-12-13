export type CategoriaLojaKcoins = 'chassi3d' | 'cabos3d' | 'led3d' | 'mesa2d';

export interface ItemLojaKcoins {
  id: string;
  categoria: CategoriaLojaKcoins;
  nome: string;
  descricao: string;
  preco: number;
  alvo: '3D' | '2D';
  previewCor: string;
  previewSecundaria?: string;
  icone: string;
  padrao?: boolean;
  /** Configuração técnica aplicada no visualizador 3D */
  config3d?: {
    corPrimaria?: string;
    corSecundaria?: string;
    metalness?: number;
    roughness?: number;
    efeitoExtra?: 'aurora' | 'chakra-turbo';
  };
}

export interface EquipadosLoja {
  chassi3d?: string;
  cabos3d?: string;
  led3d?: string;
  mesa2d?: string[];
}

export const CATALOGO_LOJA_KCOINS: ItemLojaKcoins[] = [
  // === CHASSI 3D ===
  {
    id: 'chassi-padrao',
    categoria: 'chassi3d',
    nome: 'Chassi Estúdio Original',
    descricao: 'Acabamento fosco clássico padrão do visualizador 3D.',
    preco: 0,
    alvo: '3D',
    previewCor: '#f2f4f6',
    previewSecundaria: '#e6eaee',
    icone: '🖥️',
    padrao: true,
    config3d: { corPrimaria: '#f2f4f6', corSecundaria: '#e6eaee', metalness: 0.05, roughness: 0.5 },
  },
  {
    id: 'chassi-branco-glacial',
    categoria: 'chassi3d',
    nome: 'Chassi Branco Glacial',
    descricao: 'Pintura eletrostática branco puro acetinado para builds clean no 3D.',
    preco: 80,
    alvo: '3D',
    previewCor: '#ffffff',
    previewSecundaria: '#dbeafe',
    icone: '❄️',
    config3d: { corPrimaria: '#ffffff', corSecundaria: '#f1f5f9', metalness: 0.08, roughness: 0.34 },
  },
  {
    id: 'chassi-madeira-nogueira',
    categoria: 'chassi3d',
    nome: 'Chassi Madeira Nogueira',
    descricao: 'Acabamento orgânico em nogueira inspirada na arquitetura tradicional de Konoha.',
    preco: 140,
    alvo: '3D',
    previewCor: '#7c4d2b',
    previewSecundaria: '#4a2c17',
    icone: '🪵',
    config3d: { corPrimaria: '#7c4d2b', corSecundaria: '#4a2c17', metalness: 0.04, roughness: 0.74 },
  },
  {
    id: 'chassi-carbono-stealth',
    categoria: 'chassi3d',
    nome: 'Chassi Carbono Stealth',
    descricao: 'Estrutura grafite metálico escuro para destacar os LEDs internos no 3D.',
    preco: 120,
    alvo: '3D',
    previewCor: '#1a1e26',
    previewSecundaria: '#0f1318',
    icone: '🖤',
    config3d: { corPrimaria: '#1e232c', corSecundaria: '#12161d', metalness: 0.48, roughness: 0.4 },
  },

  // === CABOS SLEEVED 3D ===
  {
    id: 'cabos-padrao',
    categoria: 'cabos3d',
    nome: 'Cabos Preto Original',
    descricao: 'Malha trançada preta padrão da fonte modular.',
    preco: 0,
    alvo: '3D',
    previewCor: '#1d2128',
    icone: '🔌',
    padrao: true,
    config3d: { corPrimaria: '#1d2128' },
  },
  {
    id: 'cabos-laranja-konoha',
    categoria: 'cabos3d',
    nome: 'Cabos Sleeved Laranja Konoha',
    descricao: 'Cabos 24-pinos, EPS e PCIe trançados em laranja vibrante.',
    preco: 60,
    alvo: '3D',
    previewCor: '#ff6a13',
    icone: '🟠',
    config3d: { corPrimaria: '#ff6a13' },
  },
  {
    id: 'cabos-esmeralda-folha',
    categoria: 'cabos3d',
    nome: 'Cabos Sleeved Verde Folha',
    descricao: 'Malha sleeved em verde esmeralda para combinar com a identidade Konoha.',
    preco: 60,
    alvo: '3D',
    previewCor: '#10b981',
    icone: '🟢',
    config3d: { corPrimaria: '#10b981' },
  },
  {
    id: 'cabos-carmesim',
    categoria: 'cabos3d',
    nome: 'Cabos Sleeved Carmesim',
    descricao: 'Cabos personalizados em vermelho intenso de alta visibilidade.',
    preco: 75,
    alvo: '3D',
    previewCor: '#e11d48',
    icone: '🔴',
    config3d: { corPrimaria: '#e11d48' },
  },

  // === PADRÕES RGB 3D ===
  {
    id: 'led-padrao',
    categoria: 'led3d',
    nome: 'RGB Clássico',
    descricao: 'Usa normalmente a cor e o efeito escolhidos no painel do 3D.',
    preco: 0,
    alvo: '3D',
    previewCor: '#ff6b00',
    icone: '💡',
    padrao: true,
  },
  {
    id: 'led-aurora',
    categoria: 'led3d',
    nome: 'Padrão RGB Aurora Boreal',
    descricao: 'Transição contínua e suave entre esmeralda, ciano e violeta nas ventoinhas 3D.',
    preco: 100,
    alvo: '3D',
    previewCor: '#14b8a6',
    previewSecundaria: '#8b5cf6',
    icone: '🌌',
    config3d: { efeitoExtra: 'aurora' },
  },
  {
    id: 'led-chakra-turbo',
    categoria: 'led3d',
    nome: 'Padrão RGB Chakra Turbo',
    descricao: 'Pulso energético entre âmbar, laranja Konoha e dourado de alta intensidade.',
    preco: 130,
    alvo: '3D',
    previewCor: '#ff6a13',
    previewSecundaria: '#facc15',
    icone: '🔥',
    config3d: { efeitoExtra: 'chakra-turbo' },
  },

  // === ITENS EXTRAS NA MESA DO OPERAÇÃO GABINETE 2D ===
  {
    id: 'mesa-bonsai',
    categoria: 'mesa2d',
    nome: 'Bonsai da Vila da Folha',
    descricao: 'Adiciona um bonsai decorativo em vaso cerâmico na mesa do Operação Gabinete.',
    preco: 70,
    alvo: '2D',
    previewCor: '#15803d',
    previewSecundaria: '#92400e',
    icone: '🌿',
  },
  {
    id: 'mesa-caneca',
    categoria: 'mesa2d',
    nome: 'Caneca Café Dev Konoha',
    descricao: 'Caneca quente com vapor animado sobre a mesa gamer ao sair pela ventoinha.',
    preco: 50,
    alvo: '2D',
    previewCor: '#ea580c',
    previewSecundaria: '#fef3c7',
    icone: '☕',
  },
  {
    id: 'mesa-lightbar',
    categoria: 'mesa2d',
    nome: 'Barra Ambilight Pro',
    descricao: 'Adiciona barra de LED RGB reativa no topo do monitor 2D na mesa de periféricos.',
    preco: 90,
    alvo: '2D',
    previewCor: '#06b6d4',
    previewSecundaria: '#f97316',
    icone: '🌈',
  },
  {
    id: 'mesa-trofeu',
    categoria: 'mesa2d',
    nome: 'Troféu Hokage de Hardware',
    descricao: 'Exibe um troféu dourado brilhante na mesa do técnico em Operação Gabinete.',
    preco: 110,
    alvo: '2D',
    previewCor: '#eab308',
    previewSecundaria: '#fef08a',
    icone: '🏆',
  },
];

export function buscarItemLoja(id?: string): ItemLojaKcoins | undefined {
  if (!id) return undefined;
  return CATALOGO_LOJA_KCOINS.find((item) => item.id === id);
}

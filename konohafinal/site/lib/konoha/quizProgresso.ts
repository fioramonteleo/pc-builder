'use client';
import { useMemo, useSyncExternalStore } from 'react';
import { definirPreferencia, lerPreferencia } from '@/lib/preferencias';
import { aplicarPrivilegiosAdmin, ehEmailAdmin } from '@/lib/konoha/admin';
import type { CategoriaLojaKcoins, EquipadosLoja } from '@/lib/konoha/lojaKcoins';

export type PatenteNinja =
  | 'ESTUDANTE'
  | 'GENIN'
  | 'CHUNIN'
  | 'JONIN'
  | 'ANBU'
  | 'SANNIN'
  | 'KAGE'
  | 'HOKAGE';

export type Patente = PatenteNinja;

export interface InfoPatente {
  nivel: number;
  id: PatenteNinja;
  patente: PatenteNinja;
  nome: string;
  rotulo: string;
  emoji: string;
  cor: string;
  bgGradiente: string;
  borderCor: string;
  xpMinimo: number;
  xpProximo: number;
  descricao: string;
  requisito: string;
  mensagemVitoria: string;
}

export const NIVEIS_NINJA: InfoPatente[] = [
  {
    nivel: 1,
    id: 'ESTUDANTE',
    patente: 'ESTUDANTE',
    nome: 'Estudante da Academia',
    rotulo: 'Iniciante Ninja',
    emoji: '🎒',
    cor: '#94a3b8',
    bgGradiente: 'from-[#64748b]/20 via-[#94a3b8]/10 to-transparent',
    borderCor: '#94a3b8',
    xpMinimo: 0,
    xpProximo: 150,
    descricao: 'Iniciando o treinamento ninja de hardware na Vila de Konoha.',
    requisito: '0 a 149 XP · Patente inicial de todo estudante de Konoha',
    mensagemVitoria: 'Você está na Academia Ninja! Continue respondendo para acumular XP e se graduar como Genin!',
  },
  {
    nivel: 2,
    id: 'GENIN',
    patente: 'GENIN',
    nome: 'Genin',
    rotulo: 'Graduado de Konoha',
    emoji: '🍃',
    cor: '#22c55e',
    bgGradiente: 'from-[#16a34a]/20 via-[#22c55e]/10 to-transparent',
    borderCor: '#22c55e',
    xpMinimo: 150,
    xpProximo: 400,
    descricao: 'Ninja oficial formado na academia, dominando os componentes básicos do computador.',
    requisito: '150 a 399 XP · Requer 150 XP acumulados',
    mensagemVitoria: 'PARABÉNS! Você alcançou a patente GENIN! A bandana da Folha é sua!',
  },
  {
    nivel: 3,
    id: 'CHUNIN',
    patente: 'CHUNIN',
    nome: 'Chūnin',
    rotulo: 'Estrategista de Esquadrão',
    emoji: '🛡️',
    cor: '#3b82f6',
    bgGradiente: 'from-[#2563eb]/20 via-[#3b82f6]/10 to-transparent',
    borderCor: '#3b82f6',
    xpMinimo: 400,
    xpProximo: 800,
    descricao: 'Líder tático com compreensão aprofundada de barramentos, memórias e fluxo de dados.',
    requisito: '400 a 799 XP · Requer 400 XP acumulados',
    mensagemVitoria: 'APROVADO NO EXAME CHŪNIN! Sua visão técnica e liderança estratégica foram comprovadas!',
  },
  {
    nivel: 4,
    id: 'JONIN',
    patente: 'JONIN',
    nome: 'Jōnin',
    rotulo: 'Elite de Konoha',
    emoji: '⚔️',
    cor: '#8b5cf6',
    bgGradiente: 'from-[#7c3aed]/20 via-[#8b5cf6]/10 to-transparent',
    borderCor: '#8b5cf6',
    xpMinimo: 800,
    xpProximo: 1400,
    descricao: 'Ninja de elite com alto domínio da CPU, ciclo de busca, registradores e execução.',
    requisito: '800 a 1.399 XP · Requer 800 XP acumulados',
    mensagemVitoria: 'INCRÍVEL! Patente JŌNIN conquistada! Você domina as técnicas mais avançadas da arquitetura!',
  },
  {
    nivel: 5,
    id: 'ANBU',
    patente: 'ANBU',
    nome: 'ANBU',
    rotulo: 'Forças Especiais',
    emoji: '🎭',
    cor: '#ec4899',
    bgGradiente: 'from-[#db2777]/20 via-[#ec4899]/10 to-transparent',
    borderCor: '#ec4899',
    xpMinimo: 1400,
    xpProximo: 2200,
    descricao: 'Força tática secreta especializada em operações críticas de baixo nível e hardware profundo.',
    requisito: '1.400 a 2.199 XP · Requer 1.400 XP acumulados',
    mensagemVitoria: 'ELITE ANBU! Suas habilidades com computação operam nas sombras dos registradores e Von Neumann!',
  },
  {
    nivel: 6,
    id: 'SANNIN',
    patente: 'SANNIN',
    nome: 'Sannin',
    rotulo: 'Sannin Lendário',
    emoji: '🐸',
    cor: '#f97316',
    bgGradiente: 'from-[#ea580c]/20 via-[#f97316]/10 to-transparent',
    borderCor: '#f97316',
    xpMinimo: 2200,
    xpProximo: 3200,
    descricao: 'Um dos três ninjas lendários de Konoha, autoridade respeitada em todo o mundo tecnológico.',
    requisito: '2.200 a 3.199 XP · Requer 2.200 XP acumulados',
    mensagemVitoria: 'LENDÁRIO! Você alcançou o posto de SANNIN! Seus conhecimentos inspiram toda a vila!',
  },
  {
    nivel: 7,
    id: 'KAGE',
    patente: 'KAGE',
    nome: 'Kage',
    rotulo: 'Líder Guardião',
    emoji: '⚡',
    cor: '#eab308',
    bgGradiente: 'from-[#ca8a04]/20 via-[#eab308]/10 to-transparent',
    borderCor: '#eab308',
    xpMinimo: 3200,
    xpProximo: 4500,
    descricao: 'Pilar soberano de sabedoria, capaz de proteger e orientar toda a comunidade de hardware.',
    requisito: '3.200 a 4.499 XP · Requer 3.200 XP acumulados',
    mensagemVitoria: 'PATENTE KAGE! O poder e a precisão do seu conhecimento estão no ápice das grandes nações!',
  },
  {
    nivel: 8,
    id: 'HOKAGE',
    patente: 'HOKAGE',
    nome: 'Hokage',
    rotulo: 'Líder Supremo de Konoha',
    emoji: '🔥',
    cor: '#ef4444',
    bgGradiente: 'from-[#dc2626]/20 via-[#ef4444]/10 to-transparent',
    borderCor: '#ef4444',
    xpMinimo: 4500,
    xpProximo: 4500,
    descricao: 'A patente máxima da Vila da Folha! O maior líder e especialista em arquitetura de toda Konoha.',
    requisito: '4.500+ XP · Nível Máximo do Universo Konoha',
    mensagemVitoria: 'A VONTADE DO FOGO! Você é oficialmente o HOKAGE DE KONOHA! O mestre supremo absoluto do hardware!',
  },
];

export const DADOS_PATENTES: Record<PatenteNinja, InfoPatente> = NIVEIS_NINJA.reduce(
  (acc, n) => {
    acc[n.patente] = n;
    return acc;
  },
  {} as Record<PatenteNinja, InfoPatente>
);

export const XP_POR_ACERTO = 50;

export interface InfoNivelConta {
  nivel: number;
  patente: PatenteNinja;
  dadosPatente: InfoPatente;
  xpAtual: number;
  xpNivelAtual: number;
  xpProximoNivel: number;
  xpNecessarioNivel: number;
  xpProgressoNivel: number;
  xpFaltaProximo: number;
  porcentagemBarra: number;
  isMaximo: boolean;
}

export function calcularNivelEProgressoXP(totalXp: number): InfoNivelConta {
  const xp = Math.max(0, Math.floor(totalXp || 0));
  let defAtual = NIVEIS_NINJA[0];

  for (let i = NIVEIS_NINJA.length - 1; i >= 0; i--) {
    if (xp >= NIVEIS_NINJA[i].xpMinimo) {
      defAtual = NIVEIS_NINJA[i];
      break;
    }
  }

  const isMaximo = defAtual.nivel === NIVEIS_NINJA.length;
  const xpNivelAtual = defAtual.xpMinimo;
  const xpProximoNivel = defAtual.xpProximo;
  const xpNecessarioNivel = isMaximo ? 1 : Math.max(1, xpProximoNivel - xpNivelAtual);
  const xpProgressoNivel = isMaximo ? xpNecessarioNivel : Math.max(0, xp - xpNivelAtual);
  const xpFaltaProximo = isMaximo ? 0 : Math.max(0, xpProximoNivel - xp);
  const porcentagemBarra = isMaximo
    ? 100
    : Math.min(100, Math.max(0, Math.round((xpProgressoNivel / xpNecessarioNivel) * 100)));

  return {
    nivel: defAtual.nivel,
    patente: defAtual.patente,
    dadosPatente: defAtual,
    xpAtual: xp,
    xpNivelAtual,
    xpProximoNivel,
    xpNecessarioNivel,
    xpProgressoNivel,
    xpFaltaProximo,
    porcentagemBarra,
    isMaximo,
  };
}

export interface ItemHistoricoQuiz {
  id: string;
  temaId: string;
  temaTitulo: string;
  acertos: number;
  total: number;
  xpGanho: number;
  patente: PatenteNinja;
  dataISO: string;
  dataFormatada: string;
}

export interface ResumoTemaProgresso {
  temaId: string;
  temaTitulo: string;
  melhorAcertos: number;
  totalPerguntas: number;
  melhorPatente: PatenteNinja;
  tentativas: number;
  ultimaTentativaISO: string;
}

export interface PerfilProgressoQuiz {
  email: string;
  nome?: string;
  foto?: string;
  totalXp: number;
  kcoins: number;
  conquistasJogo: Record<string, string>;
  itensLoja?: string[];
  equipadosLoja?: EquipadosLoja;
  nivel: number;
  patenteGeral: PatenteNinja;
  totalJogos: number;
  totalAcertos: number;
  totalPerguntasRespondidas: number;
  taxaAcertosGeral: number; // 0 a 100
  temas: Record<string, ResumoTemaProgresso>;
  historico: ItemHistoricoQuiz[];
}

const CHAVE_PREFIXO = 'konoha_quiz_v2_';
const ouvintes = new Set<() => void>();

function emitirMudanca() {
  ouvintes.forEach((fn) => fn());
}

/**
 * Avalia o desempenho na rodada atual do quiz:
 * - Acertou todas (100%): HOKAGE (Desempenho Ninja Perfeito!)
 * - Acertou metade ou mais (>= 50%): CHUNIN (Aprovado no Exame Ninja!)
 * - Não acertou nada ou abaixo da metade: ESTUDANTE (Treinar na Academia!)
 */
export function calcularPatente(acertos: number, total: number): PatenteNinja {
  if (total <= 0) return 'ESTUDANTE';
  if (acertos === total) return 'HOKAGE';
  if (acertos >= Math.ceil(total / 2)) return 'CHUNIN';
  return 'ESTUDANTE';
}

function obterChaveStorage(email?: string | null): string {
  const identificador = (email || 'visitante').trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  return `${CHAVE_PREFIXO}${identificador}`;
}

export function criarPerfilVazio(email: string = 'visitante', nome?: string): PerfilProgressoQuiz {
  const infoNivel = calcularNivelEProgressoXP(0);
  return {
    email,
    nome: nome || (email === 'visitante' ? 'Visitante' : email.split('@')[0]),
    totalXp: 0,
    kcoins: 0,
    conquistasJogo: {},
    itensLoja: [],
    equipadosLoja: { chassi3d: 'chassi-padrao', cabos3d: 'cabos-padrao', led3d: 'led-padrao', mesa2d: [] },
    nivel: infoNivel.nivel,
    patenteGeral: infoNivel.patente,
    totalJogos: 0,
    totalAcertos: 0,
    totalPerguntasRespondidas: 0,
    taxaAcertosGeral: 0,
    temas: {},
    historico: [],
  };
}

const cachePerfil: Record<string, PerfilProgressoQuiz> = {};

function normalizarPerfilSalvo(perfil: any, email: string): PerfilProgressoQuiz {
  const totalAcertos = Number(perfil.totalAcertos) || 0;
  // Se o perfil antigo não tinha XP gravado, calcula com base nos acertos históricos
  const totalXp = Number(perfil.totalXp) >= 0 ? Number(perfil.totalXp) : totalAcertos * XP_POR_ACERTO;
  const infoNivel = calcularNivelEProgressoXP(totalXp);

  // Mapeia eventuais patentes antigas para as patentes de Naruto
  const mapaAntigo: Record<string, PatenteNinja> = {
    DIAMANTE: 'HOKAGE',
    OURO: 'CHUNIN',
    FERRO: 'ESTUDANTE',
  };

  const temasNormalizados: Record<string, ResumoTemaProgresso> = {};
  if (perfil.temas && typeof perfil.temas === 'object') {
    Object.entries(perfil.temas).forEach(([chave, val]: [string, any]) => {
      temasNormalizados[chave] = {
        ...val,
        melhorPatente: mapaAntigo[val.melhorPatente] || val.melhorPatente || 'ESTUDANTE',
      };
    });
  }

  const historicoNormalizado: ItemHistoricoQuiz[] = Array.isArray(perfil.historico)
    ? perfil.historico.map((h: any) => ({
        ...h,
        xpGanho: Number(h.xpGanho) >= 0 ? Number(h.xpGanho) : (Number(h.acertos) || 0) * XP_POR_ACERTO,
        patente: mapaAntigo[h.patente] || h.patente || 'ESTUDANTE',
      }))
    : [];

  return {
    email,
    nome: perfil.nome || (email === 'visitante' ? 'Visitante' : email.split('@')[0]),
    foto: perfil.foto,
    totalXp,
    kcoins: Math.max(0, Number(perfil.kcoins) || 0),
    conquistasJogo: perfil.conquistasJogo && typeof perfil.conquistasJogo === 'object' ? { ...perfil.conquistasJogo } : {},
    itensLoja: Array.isArray(perfil.itensLoja)
      ? Array.from(new Set(perfil.itensLoja.filter((x: unknown): x is string => typeof x === 'string')))
      : [],
    equipadosLoja:
      perfil.equipadosLoja && typeof perfil.equipadosLoja === 'object'
        ? {
            chassi3d: typeof perfil.equipadosLoja.chassi3d === 'string' ? perfil.equipadosLoja.chassi3d : 'chassi-padrao',
            cabos3d: typeof perfil.equipadosLoja.cabos3d === 'string' ? perfil.equipadosLoja.cabos3d : 'cabos-padrao',
            led3d: typeof perfil.equipadosLoja.led3d === 'string' ? perfil.equipadosLoja.led3d : 'led-padrao',
            mesa2d: Array.isArray(perfil.equipadosLoja.mesa2d)
              ? Array.from(new Set(perfil.equipadosLoja.mesa2d.filter((x: unknown): x is string => typeof x === 'string')))
              : [],
          }
        : { chassi3d: 'chassi-padrao', cabos3d: 'cabos-padrao', led3d: 'led-padrao', mesa2d: [] },
    nivel: infoNivel.nivel,
    patenteGeral: infoNivel.patente,
    totalJogos: Number(perfil.totalJogos) || 0,
    totalAcertos,
    totalPerguntasRespondidas: Number(perfil.totalPerguntasRespondidas) || 0,
    taxaAcertosGeral: Number(perfil.taxaAcertosGeral) || 0,
    temas: temasNormalizados,
    historico: historicoNormalizado,
  };
}

export function obterProgressoUsuario(email?: string | null): PerfilProgressoQuiz {
  const chave = obterChaveStorage(email);
  if (cachePerfil[chave]) {
    return cachePerfil[chave];
  }
  if (typeof window === 'undefined') {
    const vazio = aplicarPrivilegiosAdmin(criarPerfilVazio(email || 'visitante'));
    cachePerfil[chave] = vazio;
    return vazio;
  }
  try {
    const dados = localStorage.getItem(chave);
    if (dados) {
      const parsed = JSON.parse(dados);
      const normalizado = aplicarPrivilegiosAdmin(normalizarPerfilSalvo(parsed, email || 'visitante'));
      cachePerfil[chave] = normalizado;
      return normalizado;
    }
  } catch {
    /* fallback se houver falha de leitura */
  }
  const novoVazio = aplicarPrivilegiosAdmin(criarPerfilVazio(email || 'visitante'));
  cachePerfil[chave] = novoVazio;
  return novoVazio;
}

export function salvarResultadoQuiz(
  email: string | null | undefined,
  temaId: string,
  temaTitulo: string,
  acertos: number,
  total: number,
  runId?: string,
  dadosUsuario?: { nome?: string; foto?: string }
): {
  patente: PatenteNinja;
  xpGanho: number;
  subiuDeNivel: boolean;
  novoRecorde: boolean;
  progresso: PerfilProgressoQuiz;
  nivelAnterior: number;
  nivelAtual: number;
} {
  const patente = calcularPatente(acertos, total);
  const xpGanho = Math.max(0, acertos) * XP_POR_ACERTO;

  if (typeof window === 'undefined') {
    return {
      patente,
      xpGanho,
      subiuDeNivel: false,
      novoRecorde: false,
      progresso: criarPerfilVazio(email || 'visitante'),
      nivelAnterior: 1,
      nivelAtual: 1,
    };
  }

  const chave = obterChaveStorage(email);
  const perfil = obterProgressoUsuario(email);

  // Anti-exploit: verifica se este runId já foi processado neste histórico
  if (runId && perfil.historico?.some((h) => h.id === runId)) {
    return {
      patente,
      xpGanho: 0,
      subiuDeNivel: false,
      novoRecorde: false,
      progresso: perfil,
      nivelAnterior: perfil.nivel,
      nivelAtual: perfil.nivel,
    };
  }

  if (dadosUsuario?.nome) perfil.nome = dadosUsuario.nome;
  if (dadosUsuario?.foto) perfil.foto = dadosUsuario.foto;
  if (email) perfil.email = email;

  const nivelAnterior = perfil.nivel;

  // Atualiza métricas e concede XP das respostas corretas
  perfil.totalJogos += 1;
  perfil.totalAcertos += acertos;
  perfil.totalPerguntasRespondidas += total;
  perfil.totalXp = (perfil.totalXp || 0) + xpGanho;
  perfil.taxaAcertosGeral =
    perfil.totalPerguntasRespondidas > 0
      ? Math.round((perfil.totalAcertos / perfil.totalPerguntasRespondidas) * 100)
      : 0;

  // Atualiza nível e patente com base no novo XP acumulado
  const infoNivel = calcularNivelEProgressoXP(perfil.totalXp);
  perfil.nivel = infoNivel.nivel;
  perfil.patenteGeral = infoNivel.patente;
  const subiuDeNivel = perfil.nivel > nivelAnterior;

  const ordemPatente: Record<PatenteNinja, number> = {
    ESTUDANTE: 1,
    GENIN: 2,
    CHUNIN: 3,
    JONIN: 4,
    ANBU: 5,
    SANNIN: 6,
    KAGE: 7,
    HOKAGE: 8,
  };
  let novoRecorde = false;

  const temaAnterior = perfil.temas[temaId];
  if (!temaAnterior) {
    perfil.temas[temaId] = {
      temaId,
      temaTitulo,
      melhorAcertos: acertos,
      totalPerguntas: total,
      melhorPatente: patente,
      tentativas: 1,
      ultimaTentativaISO: new Date().toISOString(),
    };
    novoRecorde = true;
  } else {
    temaAnterior.tentativas += 1;
    temaAnterior.ultimaTentativaISO = new Date().toISOString();
    if (
      ordemPatente[patente] > (ordemPatente[temaAnterior.melhorPatente] || 0) ||
      (patente === temaAnterior.melhorPatente && acertos > temaAnterior.melhorAcertos)
    ) {
      temaAnterior.melhorPatente = patente;
      temaAnterior.melhorAcertos = acertos;
      novoRecorde = true;
    }
  }

  const agora = new Date();
  const idPartida = runId || 'partida_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const novoItemHistorico: ItemHistoricoQuiz = {
    id: idPartida,
    temaId,
    temaTitulo,
    acertos,
    total,
    xpGanho,
    patente,
    dataISO: agora.toISOString(),
    dataFormatada: agora.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  // Mantém os últimos 30 registros no histórico
  perfil.historico = [novoItemHistorico, ...(perfil.historico || [])].slice(0, 30);

  try {
    localStorage.setItem(chave, JSON.stringify(perfil));
  } catch {
    /* storage cheio ou desabilitado */
  }

  cachePerfil[chave] = { ...perfil };
  emitirMudanca();
  enviarProgressoParaNuvem(perfil);
  return {
    patente,
    xpGanho,
    subiuDeNivel,
    novoRecorde,
    progresso: perfil,
    nivelAnterior,
    nivelAtual: perfil.nivel,
  };
}

export interface RecompensaJogoInput {
  runId: string;
  fase: number;
  titulo: string;
  xp: number;
  kcoins: number;
  etapas: number;
  erros: number;
  conquistas?: { id: string; nome: string }[];
  dadosUsuario?: { nome?: string; foto?: string };
}

/**
 * Integra XP, K-Coins e conquistas do minigame Hardware Quest / Operação Gabinete
 * diretamente ao perfil de gamificação da Konoha Hardware (sem sistema paralelo).
 */
export function registrarRecompensaJogo(
  email: string | null | undefined,
  dados: RecompensaJogoInput
): {
  xpGanho: number;
  kcoinsGanhos: number;
  subiuDeNivel: boolean;
  nivelAnterior: number;
  nivelAtual: number;
  progresso: PerfilProgressoQuiz;
} {
  const xpGanho = Math.max(0, Math.floor(dados.xp || 0));
  const kcoinsGanhos = Math.max(0, Math.floor(dados.kcoins || 0));

  if (typeof window === 'undefined') {
    return {
      xpGanho,
      kcoinsGanhos,
      subiuDeNivel: false,
      nivelAnterior: 1,
      nivelAtual: 1,
      progresso: criarPerfilVazio(email || 'visitante'),
    };
  }

  const chave = obterChaveStorage(email);
  const perfil = obterProgressoUsuario(email);

  // Anti-duplicação via runId
  if (dados.runId && (perfil.historico?.some((h) => h.id === dados.runId) || (dados.runId.startsWith('chakra-phase-') && perfil.conquistasJogo?.[dados.runId]))) {
    return {
      xpGanho: 0,
      kcoinsGanhos: 0,
      subiuDeNivel: false,
      nivelAnterior: perfil.nivel,
      nivelAtual: perfil.nivel,
      progresso: perfil,
    };
  }

  if (dados.dadosUsuario?.nome) perfil.nome = dados.dadosUsuario.nome;
  if (dados.dadosUsuario?.foto) perfil.foto = dados.dadosUsuario.foto;
  if (email) perfil.email = email;

  const nivelAnterior = perfil.nivel;
  perfil.totalXp = (perfil.totalXp || 0) + xpGanho;
  perfil.kcoins = (perfil.kcoins || 0) + kcoinsGanhos;
  perfil.totalJogos = (perfil.totalJogos || 0) + 1;

  if (dados.conquistas && dados.conquistas.length) {
    const agoraISO = new Date().toISOString();
    perfil.conquistasJogo = { ...(perfil.conquistasJogo || {}) };
    dados.conquistas.forEach((c) => {
      if (c.id && !perfil.conquistasJogo[c.id]) {
        perfil.conquistasJogo[c.id] = agoraISO;
      }
    });
  }

  const infoNivel = calcularNivelEProgressoXP(perfil.totalXp);
  perfil.nivel = infoNivel.nivel;
  perfil.patenteGeral = infoNivel.patente;
  const subiuDeNivel = perfil.nivel > nivelAnterior;

  const agora = new Date();
  const patenteRodada: PatenteNinja = dados.erros === 0 ? 'HOKAGE' : dados.erros <= 2 ? 'CHUNIN' : 'ESTUDANTE';
  const novoItem: ItemHistoricoQuiz = {
    id: dados.runId || 'hq_' + Date.now(),
    temaId: `hardware_quest_f${dados.fase}`,
    temaTitulo: dados.titulo,
    acertos: Math.max(1, dados.etapas - dados.erros),
    total: Math.max(1, dados.etapas),
    xpGanho,
    patente: patenteRodada,
    dataISO: agora.toISOString(),
    dataFormatada: agora.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  perfil.historico = [novoItem, ...(perfil.historico || [])].slice(0, 30);

  try {
    localStorage.setItem(chave, JSON.stringify(perfil));
  } catch {
    /* storage indisponível */
  }

  cachePerfil[chave] = { ...perfil };
  emitirMudanca();
  enviarProgressoParaNuvem(perfil);

  return {
    xpGanho,
    kcoinsGanhos,
    subiuDeNivel,
    nivelAnterior,
    nivelAtual: perfil.nivel,
    progresso: perfil,
  };
}

export function migrarProgressoConvidadoParaGoogle(emailGoogle: string, nome?: string, foto?: string): void {
  if (typeof window === 'undefined' || !emailGoogle) return;
  const perfilConvidado = obterProgressoUsuario('visitante');
  if (perfilConvidado.totalJogos === 0 && perfilConvidado.totalXp === 0 && (perfilConvidado.kcoins || 0) === 0) return;

  const chaveGoogle = obterChaveStorage(emailGoogle);
  const perfilGoogle = obterProgressoUsuario(emailGoogle);

  perfilGoogle.nome = nome || perfilGoogle.nome || emailGoogle.split('@')[0];
  if (foto) perfilGoogle.foto = foto;
  perfilGoogle.email = emailGoogle;

  Object.values(perfilConvidado.temas).forEach((tConvidado) => {
    const tGoogle = perfilGoogle.temas[tConvidado.temaId];
    if (!tGoogle) {
      perfilGoogle.temas[tConvidado.temaId] = { ...tConvidado };
    } else {
      const ordem: Record<PatenteNinja, number> = {
        ESTUDANTE: 1,
        GENIN: 2,
        CHUNIN: 3,
        JONIN: 4,
        ANBU: 5,
        SANNIN: 6,
        KAGE: 7,
        HOKAGE: 8,
      };
      tGoogle.tentativas += tConvidado.tentativas;
      if (
        (ordem[tConvidado.melhorPatente] || 0) > (ordem[tGoogle.melhorPatente] || 0) ||
        tConvidado.melhorAcertos > tGoogle.melhorAcertos
      ) {
        tGoogle.melhorPatente = tConvidado.melhorPatente;
        tGoogle.melhorAcertos = tConvidado.melhorAcertos;
      }
    }
  });

  perfilGoogle.totalJogos += perfilConvidado.totalJogos;
  perfilGoogle.totalAcertos += perfilConvidado.totalAcertos;
  perfilGoogle.totalPerguntasRespondidas += perfilConvidado.totalPerguntasRespondidas;
  // As recompensas do Circuit são únicas por perfil, inclusive ao migrar o visitante.
  const xpCircuitDuplicado = [100, 150, 250, 400].reduce((soma, xp, i) => {
    const id = `chakra-phase-${i + 1}`;
    return soma + (perfilGoogle.conquistasJogo?.[id] && perfilConvidado.conquistasJogo?.[id] ? xp : 0);
  }, 0);
  perfilGoogle.totalXp = Math.max(0, (perfilGoogle.totalXp || 0) + (perfilConvidado.totalXp || 0) - xpCircuitDuplicado);
  perfilGoogle.kcoins = (perfilGoogle.kcoins || 0) + (perfilConvidado.kcoins || 0);
  perfilGoogle.conquistasJogo = {
    ...(perfilConvidado.conquistasJogo || {}),
    ...(perfilGoogle.conquistasJogo || {}),
  };
  perfilGoogle.itensLoja = Array.from(
    new Set([...(perfilGoogle.itensLoja || []), ...(perfilConvidado.itensLoja || [])]),
  );
  perfilGoogle.equipadosLoja = {
    chassi3d: perfilGoogle.equipadosLoja?.chassi3d || perfilConvidado.equipadosLoja?.chassi3d || 'chassi-padrao',
    cabos3d: perfilGoogle.equipadosLoja?.cabos3d || perfilConvidado.equipadosLoja?.cabos3d || 'cabos-padrao',
    led3d: perfilGoogle.equipadosLoja?.led3d || perfilConvidado.equipadosLoja?.led3d || 'led-padrao',
    mesa2d: Array.from(
      new Set([...(perfilGoogle.equipadosLoja?.mesa2d || []), ...(perfilConvidado.equipadosLoja?.mesa2d || [])]),
    ),
  };
  perfilGoogle.taxaAcertosGeral =
    perfilGoogle.totalPerguntasRespondidas > 0
      ? Math.round((perfilGoogle.totalAcertos / perfilGoogle.totalPerguntasRespondidas) * 100)
      : 0;

  const infoNivel = calcularNivelEProgressoXP(perfilGoogle.totalXp);
  perfilGoogle.nivel = infoNivel.nivel;
  perfilGoogle.patenteGeral = infoNivel.patente;

  perfilGoogle.historico = [...(perfilConvidado.historico || []), ...(perfilGoogle.historico || [])].slice(0, 40);

  try {
    localStorage.setItem(chaveGoogle, JSON.stringify(perfilGoogle));
    localStorage.removeItem(obterChaveStorage('visitante'));
  } catch {
    /* segue */
  }

  cachePerfil[chaveGoogle] = { ...perfilGoogle };
  delete cachePerfil[obterChaveStorage('visitante')];
  emitirMudanca();
  enviarProgressoParaNuvem(perfilGoogle);
}

function enviarProgressoParaNuvem(perfil: PerfilProgressoQuiz): void {
  if (typeof window === 'undefined') return;
  const email = perfil.email?.trim().toLowerCase();
  if (!email || email === 'visitante' || email.endsWith('@konohahardware.com.br')) return;
  void fetch('/api/user-data', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quizProgress: perfil }),
  }).catch(() => {});
}

export async function sincronizarProgressoNuvem(email: string): Promise<void> {
  if (typeof window === 'undefined' || !email) return;
  const emailLimpo = email.trim().toLowerCase();
  if (!emailLimpo || emailLimpo === 'visitante' || emailLimpo.endsWith('@konohahardware.com.br')) return;

  try {
    const resp = await fetch('/api/user-data', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!resp.ok) return;
    const payload = (await resp.json()) as { quizProgress?: Partial<PerfilProgressoQuiz> | null };
    const nuvem = payload.quizProgress;
    const local = obterProgressoUsuario(emailLimpo);

    // Absorve também conquistas já desbloqueadas no save local do mini-game do gabinete neste dispositivo
    const conquistasIframe: Record<string, string> = {};
    try {
      const rawGame = localStorage.getItem('hq_operacao_gabinete_v1');
      if (rawGame) {
        const parsedGame = JSON.parse(rawGame) as { conquistas?: Record<string, string> };
        if (parsedGame?.conquistas && typeof parsedGame.conquistas === 'object') {
          Object.assign(conquistasIframe, parsedGame.conquistas);
        }
      }
    } catch {
      /* ignora */
    }

    const conquistasCombinadas: Record<string, string> = {
      ...(nuvem?.conquistasJogo || {}),
      ...(local.conquistasJogo || {}),
      ...conquistasIframe,
    };

    const temasCombinados: Record<string, ResumoTemaProgresso> = { ...(nuvem?.temas || {}) };
    for (const [temaId, st] of Object.entries(local.temas || {})) {
      const atual = temasCombinados[temaId];
      if (!atual) {
        temasCombinados[temaId] = st;
      } else {
        temasCombinados[temaId] = {
          ...atual,
          ...st,
          melhorAcertos: Math.max(atual.melhorAcertos || 0, st.melhorAcertos || 0),
          tentativas: Math.max(atual.tentativas || 0, st.tentativas || 0),
        };
      }
    }

    const histMapa = new Map<string, ItemHistoricoQuiz>();
    for (const h of [...(nuvem?.historico || []), ...(local.historico || [])]) {
      if (h?.id) histMapa.set(h.id, h);
    }
    const historicoCombinado = Array.from(histMapa.values())
      .sort((a, b) => Date.parse(b.dataISO || '') - Date.parse(a.dataISO || ''))
      .slice(0, 40);

    const totalXp = Math.max(nuvem?.totalXp || 0, local.totalXp || 0);
    const kcoins = Math.max(nuvem?.kcoins || 0, local.kcoins || 0);
    const totalJogos = Math.max(nuvem?.totalJogos || 0, local.totalJogos || 0);
    const totalAcertos = Math.max(nuvem?.totalAcertos || 0, local.totalAcertos || 0);
    const totalPerguntasRespondidas = Math.max(
      nuvem?.totalPerguntasRespondidas || 0,
      local.totalPerguntasRespondidas || 0,
    );
    const infoNivel = calcularNivelEProgressoXP(totalXp);

    const itensLojaCombinados = Array.from(
      new Set([...(nuvem?.itensLoja || []), ...(local.itensLoja || [])]),
    );
    const equipadosCombinados: EquipadosLoja = {
      chassi3d: local.equipadosLoja?.chassi3d || nuvem?.equipadosLoja?.chassi3d || 'chassi-padrao',
      cabos3d: local.equipadosLoja?.cabos3d || nuvem?.equipadosLoja?.cabos3d || 'cabos-padrao',
      led3d: local.equipadosLoja?.led3d || nuvem?.equipadosLoja?.led3d || 'led-padrao',
      mesa2d: Array.from(
        new Set([...(nuvem?.equipadosLoja?.mesa2d || []), ...(local.equipadosLoja?.mesa2d || [])]),
      ),
    };

    const combinadoBruto: PerfilProgressoQuiz = {
      ...local,
      ...(nuvem || {}),
      email: emailLimpo,
      nome: local.nome || nuvem?.nome,
      foto: local.foto || nuvem?.foto,
      totalXp,
      kcoins,
      nivel: infoNivel.nivel,
      patenteGeral: infoNivel.patente,
      totalJogos,
      totalAcertos,
      totalPerguntasRespondidas,
      taxaAcertosGeral:
        totalPerguntasRespondidas > 0 ? Math.round((totalAcertos / totalPerguntasRespondidas) * 100) : 0,
      temas: temasCombinados,
      conquistasJogo: conquistasCombinadas,
      itensLoja: itensLojaCombinados,
      equipadosLoja: equipadosCombinados,
      historico: historicoCombinado,
    };

    const combinado = aplicarPrivilegiosAdmin(combinadoBruto);

    const chave = obterChaveStorage(emailLimpo);
    try {
      localStorage.setItem(chave, JSON.stringify(combinado));
    } catch {
      /* ignora */
    }
    cachePerfil[chave] = { ...combinado };
    emitirMudanca();

    const nuvemConqCount = Object.keys(nuvem?.conquistasJogo || {}).length;
    const combConqCount = Object.keys(combinado.conquistasJogo || {}).length;
    if (
      !nuvem ||
      ehEmailAdmin(emailLimpo) ||
      combConqCount > nuvemConqCount ||
      combinado.totalXp > (nuvem.totalXp || 0) ||
      combinado.kcoins > (nuvem.kcoins || 0) ||
      (combinado.itensLoja?.length || 0) > (nuvem.itensLoja?.length || 0) ||
      historicoCombinado.length > (nuvem.historico?.length || 0)
    ) {
      enviarProgressoParaNuvem(combinado);
    }
  } catch {
    /* segue offline */
  }
}

export function comprarItemLoja(
  email: string | null | undefined,
  itemId: string,
  categoria: CategoriaLojaKcoins,
  preco: number,
): { ok: boolean; motivo?: string; progresso: PerfilProgressoQuiz } {
  const perfil = obterProgressoUsuario(email);
  if (typeof window === 'undefined') {
    return { ok: false, motivo: 'Indisponível no servidor.', progresso: perfil };
  }
  const jaPossui = (perfil.itensLoja || []).includes(itemId) || preco <= 0;
  if (jaPossui) {
    return { ok: true, progresso: equiparItemLoja(email, categoria, itemId) };
  }
  if ((perfil.kcoins || 0) < preco) {
    return { ok: false, motivo: `Saldo insuficiente. Faltam ${preco - (perfil.kcoins || 0)} K-Coins.`, progresso: perfil };
  }

  const chave = obterChaveStorage(email);
  const atualizado: PerfilProgressoQuiz = {
    ...perfil,
    kcoins: Math.max(0, (perfil.kcoins || 0) - preco),
    itensLoja: Array.from(new Set([...(perfil.itensLoja || []), itemId])),
    equipadosLoja: {
      ...(perfil.equipadosLoja || { chassi3d: 'chassi-padrao', cabos3d: 'cabos-padrao', led3d: 'led-padrao', mesa2d: [] }),
    },
  };

  if (categoria === 'mesa2d') {
    atualizado.equipadosLoja!.mesa2d = Array.from(new Set([...(atualizado.equipadosLoja?.mesa2d || []), itemId]));
  } else {
    atualizado.equipadosLoja![categoria] = itemId;
  }

  try {
    localStorage.setItem(chave, JSON.stringify(atualizado));
  } catch {
    /* segue */
  }
  cachePerfil[chave] = { ...atualizado };
  emitirMudanca();
  enviarProgressoParaNuvem(atualizado);
  return { ok: true, progresso: atualizado };
}

export function equiparItemLoja(
  email: string | null | undefined,
  categoria: CategoriaLojaKcoins,
  itemId: string,
): PerfilProgressoQuiz {
  const perfil = obterProgressoUsuario(email);
  if (typeof window === 'undefined') return perfil;

  const chave = obterChaveStorage(email);
  const equipAtual: EquipadosLoja = {
    chassi3d: perfil.equipadosLoja?.chassi3d || 'chassi-padrao',
    cabos3d: perfil.equipadosLoja?.cabos3d || 'cabos-padrao',
    led3d: perfil.equipadosLoja?.led3d || 'led-padrao',
    mesa2d: [...(perfil.equipadosLoja?.mesa2d || [])],
  };

  if (categoria === 'mesa2d') {
    const lista = new Set(equipAtual.mesa2d || []);
    if (lista.has(itemId)) {
      lista.delete(itemId);
    } else {
      lista.add(itemId);
    }
    equipAtual.mesa2d = Array.from(lista);
  } else {
    equipAtual[categoria] = itemId;
  }

  const atualizado: PerfilProgressoQuiz = {
    ...perfil,
    equipadosLoja: equipAtual,
  };

  try {
    localStorage.setItem(chave, JSON.stringify(atualizado));
  } catch {
    /* segue */
  }
  cachePerfil[chave] = { ...atualizado };
  emitirMudanca();
  enviarProgressoParaNuvem(atualizado);
  return atualizado;
}

export function limparHistoricoUsuario(email?: string | null): void {
  if (typeof window === 'undefined') return;
  const chave = obterChaveStorage(email);
  try {
    localStorage.removeItem(chave);
  } catch {
    /* segue */
  }
  delete cachePerfil[chave];
  emitirMudanca();
}

export function useProgressoQuiz(email?: string | null): PerfilProgressoQuiz {
  const vazioServidor = useMemo(() => criarPerfilVazio(email || 'visitante'), [email]);
  return useSyncExternalStore(
    (cb) => {
      ouvintes.add(cb);
      return () => {
        ouvintes.delete(cb);
      };
    },
    () => obterProgressoUsuario(email),
    () => vazioServidor,
  );
}

// Ouvinte de mudança de autenticação para migração automática de visitante para conta Google
if (typeof window !== 'undefined') {
  window.addEventListener('konoha:auth-change', (e: Event) => {
    const custom = e as CustomEvent<{ email?: string; nome?: string; foto?: string; demo?: boolean } | null>;
    const usuario = custom.detail;
    if (usuario?.email) {
      migrarProgressoConvidadoParaGoogle(usuario.email, usuario.nome, usuario.foto);
      if (!usuario.demo) {
        void sincronizarProgressoNuvem(usuario.email);
      }
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith(CHAVE_PREFIXO)) {
      delete cachePerfil[e.key];
      emitirMudanca();
    }
  });
}

// ==========================================
// EFEITOS SONOROS COM WEB AUDIO API
// ==========================================

let audioCtx: AudioContext | null = null;

function obterAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtxClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtxClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function somHabilitado(): boolean {
  return lerPreferencia('som');
}

export function alternarSom(): boolean {
  try {
    definirPreferencia('som', !somHabilitado());
  } catch {
    /* storage indisponível */
  }
  return somHabilitado();
}

function tocarTom(
  frequencia: number,
  inicio: number,
  duracao: number,
  tipo: OscillatorType = 'sine',
  volume: number = 0.15
) {
  if (!somHabilitado()) return;
  const ctx = obterAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(frequencia, ctx.currentTime + inicio);

    gain.gain.setValueAtTime(0, ctx.currentTime + inicio);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + inicio + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + inicio + duracao);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + inicio);
    osc.stop(ctx.currentTime + inicio + duracao);
  } catch {
    /* navegadores com autoplay restrito */
  }
}

export function tocarSomAcerto() {
  tocarTom(698.46, 0.0, 0.12, 'triangle', 0.2);
  tocarTom(880.0, 0.08, 0.22, 'triangle', 0.22);
}

export function tocarSomErro() {
  tocarTom(277.18, 0.0, 0.16, 'sawtooth', 0.12);
  tocarTom(220.0, 0.12, 0.28, 'sawtooth', 0.12);
}

export function tocarSomSubirNivel() {
  if (!somHabilitado()) return;
  // Arpeggio triunfante de Level Up: C5 -> E5 -> G5 -> B5 -> C6
  tocarTom(523.25, 0.0, 0.12, 'triangle', 0.22);
  tocarTom(659.25, 0.1, 0.12, 'triangle', 0.22);
  tocarTom(783.99, 0.2, 0.14, 'triangle', 0.25);
  tocarTom(987.77, 0.32, 0.16, 'sine', 0.26);
  tocarTom(1046.5, 0.46, 0.55, 'sine', 0.3);
}

export function tocarSomPatente(patente: PatenteNinja) {
  if (!somHabilitado()) return;
  if (patente === 'HOKAGE' || patente === 'KAGE' || patente === 'SANNIN') {
    tocarTom(523.25, 0.0, 0.15, 'sine', 0.25);
    tocarTom(659.25, 0.12, 0.15, 'sine', 0.25);
    tocarTom(783.99, 0.24, 0.2, 'sine', 0.25);
    tocarTom(1046.5, 0.38, 0.55, 'triangle', 0.3);
  } else if (patente === 'JONIN' || patente === 'CHUNIN' || patente === 'ANBU') {
    tocarTom(587.33, 0.0, 0.14, 'triangle', 0.22);
    tocarTom(739.99, 0.12, 0.18, 'triangle', 0.22);
    tocarTom(880.0, 0.26, 0.45, 'triangle', 0.26);
  } else {
    tocarTom(330.0, 0.0, 0.18, 'triangle', 0.15);
    tocarTom(392.0, 0.14, 0.35, 'sine', 0.18);
  }
}

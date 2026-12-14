import { CATALOGO_LOJA_KCOINS } from '@/lib/konoha/lojaKcoins';
import type { PerfilProgressoQuiz, ResumoTemaProgresso } from '@/lib/konoha/quizProgresso';

export const ADMIN_EMAILS = ['leofiora2014@gmail.com'] as const;

export const ADMIN_CONQUISTAS_IDS = [
  'tecnico_iniciante',
  'detetive',
  'mestre_memoria',
  'refrigeracao',
  'guardiao_gpu',
  'armazenamento',
  'mestre_oficina',
  'mestre_konoha',
  'chakra-phase-1',
  'chakra-phase-2',
  'chakra-phase-3',
  'chakra-phase-4',
] as const;

export const ADMIN_TEMAS_QUIZ: { id: string; titulo: string }[] = [
  { id: 'componentes-basicos', titulo: 'Componentes Básicos' },
  { id: 'processador-uc', titulo: 'Processador e Unidade de Controle' },
  { id: 'ula', titulo: 'Unidade Lógica e Aritmética (ULA)' },
  { id: 'ram-e-cache', titulo: 'Memória RAM e Cache' },
  { id: 'hierarquia-memoria', titulo: 'Hierarquia de Memória' },
  { id: 'sistemas-binarios', titulo: 'Sistemas Binários' },
  { id: 'conversao-bases', titulo: 'Conversão de Bases' },
  { id: 'registradores', titulo: 'Registradores' },
  { id: 'barramentos', titulo: 'Barramentos' },
  { id: 'ciclo-instrucao', titulo: 'Ciclo de Instrução' },
  { id: 'entrada-e-saida', titulo: 'Entrada e Saída (E/S)' },
  { id: 'von-neumann', titulo: 'Arquitetura de Von Neumann' },
];

export const ADMIN_XP_MINIMO = 10000;
export const ADMIN_KCOINS_MINIMO = 99999;

export function ehEmailAdmin(email?: string | null): boolean {
  if (!email) return false;
  const limpo = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(limpo);
}

export function aplicarPrivilegiosAdmin(perfil: PerfilProgressoQuiz): PerfilProgressoQuiz {
  if (!ehEmailAdmin(perfil.email)) return perfil;

  const agoraISO = new Date().toISOString();
  const conquistasJogo: Record<string, string> = { ...(perfil.conquistasJogo || {}) };
  for (const id of ADMIN_CONQUISTAS_IDS) {
    if (!conquistasJogo[id]) {
      conquistasJogo[id] = agoraISO;
    }
  }

  const temas: Record<string, ResumoTemaProgresso> = { ...(perfil.temas || {}) };
  for (const t of ADMIN_TEMAS_QUIZ) {
    if (!temas[t.id]) {
      temas[t.id] = {
        temaId: t.id,
        temaTitulo: t.titulo,
        melhorAcertos: 5,
        totalPerguntas: 5,
        melhorPatente: 'HOKAGE',
        tentativas: 1,
        ultimaTentativaISO: agoraISO,
      };
    } else {
      temas[t.id] = {
        ...temas[t.id],
        melhorPatente: 'HOKAGE',
        melhorAcertos: Math.max(temas[t.id].melhorAcertos || 0, temas[t.id].totalPerguntas || 5),
      };
    }
  }

  const todosItensLoja = Array.from(
    new Set([...(perfil.itensLoja || []), ...CATALOGO_LOJA_KCOINS.map((i) => i.id)]),
  );

  return {
    ...perfil,
    totalXp: Math.max(perfil.totalXp || 0, ADMIN_XP_MINIMO),
    kcoins: Math.max(perfil.kcoins || 0, ADMIN_KCOINS_MINIMO),
    nivel: 8,
    patenteGeral: 'HOKAGE',
    totalJogos: Math.max(perfil.totalJogos || 0, 12),
    totalAcertos: Math.max(perfil.totalAcertos || 0, 60),
    totalPerguntasRespondidas: Math.max(perfil.totalPerguntasRespondidas || 0, 60),
    taxaAcertosGeral: Math.max(perfil.taxaAcertosGeral || 0, 100),
    conquistasJogo,
    temas,
    itensLoja: todosItensLoja,
    equipadosLoja: perfil.equipadosLoja || {
      chassi3d: 'chassi-padrao',
      cabos3d: 'cabos-padrao',
      led3d: 'led-padrao',
      mesa2d: ['mesa-bonsai', 'mesa-caneca', 'mesa-lightbar', 'mesa-trofeu'],
    },
  };
}

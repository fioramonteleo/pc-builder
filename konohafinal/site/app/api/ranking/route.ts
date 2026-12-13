import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/db';
import { getAuthenticatedUserFromRequest } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RankingEntry {
  posicao: number;
  userId: string;
  nome: string;
  foto: string | null;
  totalXp: number;
  nivel: number;
  patente: string;
  conquistas: number;
  totalJogos: number;
  ehVoce: boolean;
}

function sanitizarNomePublico(nomeBruto?: string | null): string {
  const limpo = (nomeBruto || '').trim();
  if (!limpo || limpo.includes('@')) return 'Estudante Konoha';
  const partes = limpo.split(/\s+/).filter(Boolean);
  if (partes.length <= 2) return partes.join(' ');
  return `${partes[0]} ${partes[partes.length - 1]}`;
}

function calcularPatentePorXp(xp: number): { nivel: number; patente: string } {
  if (xp >= 4500) return { nivel: 8, patente: 'HOKAGE' };
  if (xp >= 3200) return { nivel: 7, patente: 'KAGE' };
  if (xp >= 2200) return { nivel: 6, patente: 'SANNIN' };
  if (xp >= 1400) return { nivel: 5, patente: 'ANBU' };
  if (xp >= 800) return { nivel: 4, patente: 'JONIN' };
  if (xp >= 400) return { nivel: 3, patente: 'CHUNIN' };
  if (xp >= 150) return { nivel: 2, patente: 'GENIN' };
  return { nivel: 1, patente: 'ESTUDANTE' };
}

export async function GET(request: NextRequest) {
  let currentUserId: string | null = null;
  try {
    const auth = await getAuthenticatedUserFromRequest(request);
    currentUserId = auth?.user.id ?? null;
  } catch {
    currentUserId = null;
  }

  try {
    const rows = await prisma.userProgress.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            picture: true,
          },
        },
      },
      take: 200,
    });

    const listaBruta = rows
      .map((row) => {
        const qp = (row.quizProgress && typeof row.quizProgress === 'object' ? row.quizProgress : {}) as Record<
          string,
          unknown
        >;
        const totalXp = Math.max(0, Math.floor(Number(qp.totalXp) || 0));
        const totalJogos = Math.max(0, Math.floor(Number(qp.totalJogos) || 0));
        const conquistasObj =
          qp.conquistasJogo && typeof qp.conquistasJogo === 'object'
            ? (qp.conquistasJogo as Record<string, unknown>)
            : {};
        const conquistas = Object.keys(conquistasObj).length;
        const info = calcularPatentePorXp(totalXp);

        return {
          userId: row.userId,
          nome: sanitizarNomePublico(row.user?.name || (typeof qp.nome === 'string' ? qp.nome : null)),
          foto: row.user?.picture || null,
          totalXp,
          nivel: info.nivel,
          patente: info.patente,
          conquistas,
          totalJogos,
          updatedAt: row.updatedAt.getTime(),
        };
      })
      .filter((item) => item.totalXp > 0 || item.conquistas > 0 || item.totalJogos > 0)
      .sort((a, b) => {
        if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
        if (b.conquistas !== a.conquistas) return b.conquistas - a.conquistas;
        return a.updatedAt - b.updatedAt;
      });

    const rankingCompleto: RankingEntry[] = listaBruta.map((item, index) => ({
      posicao: index + 1,
      userId: item.userId,
      nome: item.nome,
      foto: item.foto,
      totalXp: item.totalXp,
      nivel: item.nivel,
      patente: item.patente,
      conquistas: item.conquistas,
      totalJogos: item.totalJogos,
      ehVoce: Boolean(currentUserId && item.userId === currentUserId),
    }));

    const top = rankingCompleto.slice(0, 25).map(({ userId: _omit, ...publico }) => publico);
    const minhaPosicao = currentUserId
      ? rankingCompleto.find((r) => r.userId === currentUserId)
      : undefined;

    return NextResponse.json(
      {
        ranking: top,
        totalParticipantes: rankingCompleto.length,
        minhaPosicao: minhaPosicao
          ? {
              posicao: minhaPosicao.posicao,
              totalXp: minhaPosicao.totalXp,
              conquistas: minhaPosicao.conquistas,
              patente: minhaPosicao.patente,
            }
          : null,
        atualizadoEm: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[api/ranking GET] Erro ao consultar leaderboard:', err);
    return NextResponse.json(
      {
        ranking: [],
        totalParticipantes: 0,
        minhaPosicao: null,
        offline: true,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

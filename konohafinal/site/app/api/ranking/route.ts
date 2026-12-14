import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_CONQUISTAS_IDS, ADMIN_EMAILS, ADMIN_XP_MINIMO, ehEmailAdmin } from '@/lib/konoha/admin';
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
  ehAdmin: boolean;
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
  let currentUserEmail: string | null = null;
  try {
    const auth = await getAuthenticatedUserFromRequest(request);
    currentUserId = auth?.user.id ?? null;
    currentUserEmail = auth?.user.email?.trim().toLowerCase() ?? null;
  } catch {
    currentUserId = null;
    currentUserEmail = null;
  }

  try {
    const [rows, adminUsers] = await Promise.all([
      prisma.userProgress.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              picture: true,
            },
          },
        },
        take: 200,
      }),
      prisma.user.findMany({
        where: { email: { in: [...ADMIN_EMAILS] } },
        select: { id: true, email: true, name: true, picture: true },
      }),
    ]);

    const mapaPorUserId = new Map<
      string,
      {
        userId: string;
        nome: string;
        foto: string | null;
        totalXp: number;
        nivel: number;
        patente: string;
        conquistas: number;
        totalJogos: number;
        ehAdmin: boolean;
        updatedAt: number;
      }
    >();

    for (const row of rows) {
      const qp = (row.quizProgress && typeof row.quizProgress === 'object' ? row.quizProgress : {}) as Record<
        string,
        unknown
      >;
      const isAdmin = ehEmailAdmin(row.user?.email);
      const xpBase = Math.max(0, Math.floor(Number(qp.totalXp) || 0));
      const totalXp = isAdmin ? Math.max(xpBase, ADMIN_XP_MINIMO) : xpBase;
      const totalJogos = isAdmin
        ? Math.max(12, Math.floor(Number(qp.totalJogos) || 0))
        : Math.max(0, Math.floor(Number(qp.totalJogos) || 0));
      const conquistasObj =
        qp.conquistasJogo && typeof qp.conquistasJogo === 'object'
          ? (qp.conquistasJogo as Record<string, unknown>)
          : {};
      const conquistas = isAdmin
        ? Math.max(ADMIN_CONQUISTAS_IDS.length, Object.keys(conquistasObj).length)
        : Object.keys(conquistasObj).length;
      const info = calcularPatentePorXp(totalXp);

      if (!isAdmin && totalXp === 0 && conquistas === 0 && totalJogos === 0) continue;

      mapaPorUserId.set(row.userId, {
        userId: row.userId,
        nome: sanitizarNomePublico(row.user?.name || (typeof qp.nome === 'string' ? qp.nome : null)),
        foto: row.user?.picture || null,
        totalXp,
        nivel: info.nivel,
        patente: info.patente,
        conquistas,
        totalJogos,
        ehAdmin: isAdmin,
        updatedAt: row.updatedAt.getTime(),
      });
    }

    // Garante que a conta administradora cadastrada apareça no Ranking mesmo antes de salvar progresso
    let adminPresente = Array.from(mapaPorUserId.values()).some((item) => item.ehAdmin);
    for (const admin of adminUsers) {
      if (!mapaPorUserId.has(admin.id)) {
        mapaPorUserId.set(admin.id, {
          userId: admin.id,
          nome: sanitizarNomePublico(admin.name || 'Leonardo Fioramonte'),
          foto: admin.picture || null,
          totalXp: ADMIN_XP_MINIMO,
          nivel: 8,
          patente: 'HOKAGE',
          conquistas: ADMIN_CONQUISTAS_IDS.length,
          totalJogos: 12,
          ehAdmin: true,
          updatedAt: 0,
        });
        adminPresente = true;
      }
    }

    if (!adminPresente) {
      mapaPorUserId.set('admin-konoha', {
        userId: 'admin-konoha',
        nome: 'Leonardo Fioramonte',
        foto: '/img/equipe/leonardo-fioramonte.jpg',
        totalXp: ADMIN_XP_MINIMO,
        nivel: 8,
        patente: 'HOKAGE',
        conquistas: ADMIN_CONQUISTAS_IDS.length,
        totalJogos: 12,
        ehAdmin: true,
        updatedAt: 0,
      });
    }

    const listaBruta = Array.from(mapaPorUserId.values()).sort((a, b) => {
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
      ehVoce: Boolean(
        (currentUserId && item.userId === currentUserId) ||
          (currentUserEmail && ehEmailAdmin(currentUserEmail) && item.ehAdmin),
      ),
      ehAdmin: item.ehAdmin,
    }));

    const top = rankingCompleto.slice(0, 25).map(({ userId: _omit, ...publico }) => publico);
    const minhaPosicao = rankingCompleto.find((r) => r.ehVoce);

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
        ranking: [
          {
            posicao: 1,
            nome: 'Leonardo Fioramonte',
            foto: '/img/equipe/leonardo-fioramonte.jpg',
            totalXp: ADMIN_XP_MINIMO,
            nivel: 8,
            patente: 'HOKAGE',
            conquistas: ADMIN_CONQUISTAS_IDS.length,
            totalJogos: 12,
            ehVoce: Boolean(currentUserEmail && ehEmailAdmin(currentUserEmail)),
            ehAdmin: true,
          },
        ],
        totalParticipantes: 1,
        minhaPosicao: null,
        offline: true,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

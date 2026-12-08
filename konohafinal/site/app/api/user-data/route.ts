import type { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/db';
import { isSameOriginRequest } from '@/lib/server/env';
import { getAuthenticatedUserFromRequest } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let tableReady = false;

async function ensureUserProgressTable() {
  if (tableReady) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "user_progress" (
        "id" TEXT NOT NULL,
        "user_id" TEXT NOT NULL,
        "quiz_progress" JSONB,
        "email_history" JSONB,
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "user_progress_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "user_progress_user_id_key" ON "user_progress"("user_id");
    `);
    tableReady = true;
  } catch (err) {
    console.error('[user-data] Erro ao garantir tabela user_progress:', err);
  }
}

export async function GET(request: NextRequest) {
  const auth = await getAuthenticatedUserFromRequest(request);
  if (!auth) {
    return NextResponse.json({ error: 'Sessão não autenticada.' }, { status: 401 });
  }

  try {
    await ensureUserProgressTable();
    const row = await prisma.userProgress.findUnique({
      where: { userId: auth.user.id },
    });

    return NextResponse.json(
      {
        quizProgress: row?.quizProgress ?? null,
        emailHistory: Array.isArray(row?.emailHistory) ? row.emailHistory : [],
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[api/user-data GET] Erro:', err);
    return NextResponse.json({ error: 'Erro ao consultar progresso na nuvem.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Origem da requisição não autorizada.' }, { status: 403 });
  }

  const auth = await getAuthenticatedUserFromRequest(request);
  if (!auth) {
    return NextResponse.json({ error: 'Sessão não autenticada.' }, { status: 401 });
  }

  let body: { quizProgress?: unknown; emailHistory?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 });
  }

  try {
    await ensureUserProgressTable();

    const dataUpdate: {
      quizProgress?: Prisma.InputJsonValue;
      emailHistory?: Prisma.InputJsonValue;
    } = {};

    if (body.quizProgress && typeof body.quizProgress === 'object') {
      dataUpdate.quizProgress = body.quizProgress as Prisma.InputJsonValue;
    }

    if (Array.isArray(body.emailHistory)) {
      const limpo = body.emailHistory
        .filter(
          (item): item is { id: string; data: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { id?: unknown }).id === 'string' &&
            typeof (item as { data?: unknown }).data === 'string',
        )
        .slice(0, 100);
      dataUpdate.emailHistory = limpo as Prisma.InputJsonValue;
    }

    const saved = await prisma.userProgress.upsert({
      where: { userId: auth.user.id },
      create: {
        userId: auth.user.id,
        quizProgress: dataUpdate.quizProgress,
        emailHistory: dataUpdate.emailHistory,
      },
      update: dataUpdate,
    });

    return NextResponse.json(
      {
        ok: true,
        updatedAt: saved.updatedAt.toISOString(),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[api/user-data PUT] Erro:', err);
    return NextResponse.json({ error: 'Erro ao salvar progresso na nuvem.' }, { status: 500 });
  }
}

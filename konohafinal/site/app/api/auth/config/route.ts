import { NextResponse } from 'next/server';
import { getGoogleOAuthConfig } from '@/lib/server/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Retorna estritamente os metadados públicos necessários para iniciar o login Google.
 * Nunca expõe segredos, status interno de banco ou variáveis privadas do servidor.
 */
export async function GET() {
  const cfg = getGoogleOAuthConfig();

  return NextResponse.json(
    {
      googleClientId: cfg.clientId,
      authMode: cfg.authMode,
    },
    {
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}

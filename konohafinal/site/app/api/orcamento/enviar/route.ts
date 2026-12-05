import { NextRequest, NextResponse } from 'next/server';
import { isSameOriginRequest } from '@/lib/server/env';
import { getAuthenticatedUserFromRequest } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Envia o orçamento em PDF diretamente pelo servidor (via Resend API),
 * evitando o escopo restrito `gmail.send` do Google OAuth que exibe a tela
 * "Google hasn't verified this app" para os usuários.
 *
 * Caso `RESEND_API_KEY` ainda não esteja configurada no servidor, retorna
 * `{ sent: false, fallbackGmailWeb: true }` para o cliente baixar o PDF e abrir
 * o Gmail Web já na conta autenticada sem exibir telas de alerta.
 */
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Origem da requisição não autorizada.' }, { status: 403 });
  }
  const auth = await getAuthenticatedUserFromRequest(request);
  if (!auth) {
    return NextResponse.json({ error: 'Sessão expirada. Entre novamente com sua conta Google.' }, { status: 401 });
  }

  let body: {
    assunto?: unknown;
    corpoTexto?: unknown;
    nomePdf?: unknown;
    pdfBase64?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dados do orçamento inválidos.' }, { status: 400 });
  }

  const assunto = typeof body.assunto === 'string' ? body.assunto.trim().slice(0, 180) : 'Orçamento Konoha Hardware';
  const corpoTexto = typeof body.corpoTexto === 'string' ? body.corpoTexto.slice(0, 20000) : '';
  const nomePdf = typeof body.nomePdf === 'string' ? body.nomePdf.replace(/[^a-zA-Z0-9._-]/g, '_') : 'orcamento-konoha.pdf';
  const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64 : '';

  if (!corpoTexto || !pdfBase64) {
    return NextResponse.json({ error: 'Conteúdo do orçamento ou PDF ausente.' }, { status: 400 });
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim() || 'Konoha Hardware <onboarding@resend.dev>';

  if (!resendKey) {
    return NextResponse.json({ sent: false, fallbackGmailWeb: true });
  }

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [auth.user.email],
        subject: assunto,
        text: corpoTexto,
        attachments: [
          {
            filename: nomePdf,
            content: pdfBase64,
          },
        ],
      }),
    });

    if (!resp.ok) {
      return NextResponse.json({ sent: false, fallbackGmailWeb: true });
    }

    const data = (await resp.json()) as { id?: string };
    return NextResponse.json({
      sent: true,
      id: data.id || `resend-${Date.now()}`,
      fallbackGmailWeb: false,
    });
  } catch {
    return NextResponse.json({ sent: false, fallbackGmailWeb: true });
  }
}

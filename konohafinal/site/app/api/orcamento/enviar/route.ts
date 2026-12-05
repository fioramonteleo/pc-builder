import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { isSameOriginRequest } from '@/lib/server/env';
import { getAuthenticatedUserFromRequest } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Envia o orçamento em PDF + corpo do e-mail automaticamente pelo servidor
 * direto para o e-mail da conta Google autenticada, sem exibir tela de
 * "Google hasn't verified this app" e sem abrir pop-up do Gmail Web.
 *
 * Provedores suportados no servidor (Vercel Environment Variables):
 * 1. Gmail SMTP (recomendado — envia para qualquer destinatário gratuitamente):
 *    `SMTP_USER` (ex.: seuemail@gmail.com) + `SMTP_PASS` (Senha de App de 16 caracteres do Google)
 * 2. Resend API (alternativa):
 *    `RESEND_API_KEY` + opcional `EMAIL_FROM`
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
  const nomePdf =
    typeof body.nomePdf === 'string' ? body.nomePdf.replace(/[^a-zA-Z0-9._-]/g, '_') : 'orcamento-konoha.pdf';
  const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64 : '';

  if (!corpoTexto || !pdfBase64) {
    return NextResponse.json({ error: 'Conteúdo do orçamento ou PDF ausente.' }, { status: 400 });
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '').trim();

  // 1. Envio automático via Gmail SMTP (Nodemailer + Senha de App)
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 465),
        secure: (process.env.SMTP_PORT || '465') === '465',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM?.trim() || `Konoha Hardware <${smtpUser}>`,
        to: auth.user.email,
        subject: assunto,
        text: corpoTexto,
        attachments: [
          {
            filename: nomePdf,
            content: Buffer.from(pdfBase64, 'base64'),
            contentType: 'application/pdf',
          },
        ],
      });

      return NextResponse.json({
        sent: true,
        id: info.messageId || `smtp-${Date.now()}`,
        fallbackGmailWeb: false,
      });
    } catch (err) {
      console.error('[api/orcamento/enviar] Erro SMTP:', err);
      return NextResponse.json(
        { error: 'Falha ao enviar o e-mail pelo servidor SMTP. Verifique SMTP_USER e SMTP_PASS.' },
        { status: 502 },
      );
    }
  }

  // 2. Alternativa via Resend API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim() || 'Konoha Hardware <onboarding@resend.dev>';

  if (resendKey) {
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

      if (resp.ok) {
        const data = (await resp.json()) as { id?: string };
        return NextResponse.json({
          sent: true,
          id: data.id || `resend-${Date.now()}`,
          fallbackGmailWeb: false,
        });
      }
    } catch (err) {
      console.error('[api/orcamento/enviar] Erro Resend:', err);
    }
  }

  return NextResponse.json({ sent: false, fallbackGmailWeb: true });
}

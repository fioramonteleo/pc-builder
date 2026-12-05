'use client';
import type { UsuarioGoogle } from './auth';
import { registrarEnvio } from './historicoEnvios';
import type { Finalidade, Selecao } from './konoha/tipos';
import {
  baixarPdfOrcamento,
  gerarPdfOrcamentoBase64,
  montarResumoTextoOrcamento,
  nomeArquivoPdfOrcamento,
} from './orcamentoPdf';

/**
 * Envia o orçamento em PDF + corpo do texto para a conta Google conectada
 * SEM solicitar o escopo restrito `gmail.send` (eliminando o aviso
 * "Google hasn't verified this app").
 *
 * 1. Tenta envio direto pelo servidor (`POST /api/orcamento/enviar` via Resend).
 * 2. Se o provedor de e-mail server-side não estiver configurado, baixa o PDF
 *    automaticamente e abre o Gmail Web diretamente na conta autenticada (`authuser`).
 */
export async function enviarMontagem(
  usuario: UsuarioGoogle,
  selecao: Selecao,
  _precoTotal: number,
  finalidade: Finalidade = 'jogos',
) {
  if (usuario.demo) throw new Error('Entre com sua conta Google para enviar o resumo.');
  const email = usuario.email.trim().toLowerCase();
  if (!/^[^<>@\s,;]+@[^<>@\s,;]+$/.test(email)) throw new Error('O endereço da conta Google é inválido.');

  const agora = new Date();
  const dataCurta = agora.toLocaleDateString('pt-BR');
  const assunto = `Orçamento Konoha.hw (${dataCurta}) — Sua montagem de PC`;
  const corpoTexto = montarResumoTextoOrcamento(selecao, finalidade, agora);
  const nomePdf = nomeArquivoPdfOrcamento(agora);
  const pdfBase64 = gerarPdfOrcamentoBase64(selecao, finalidade, agora);

  try {
    const resp = await fetch('/api/orcamento/enviar', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assunto, corpoTexto, nomePdf, pdfBase64 }),
    });

    if (resp.ok) {
      const data = (await resp.json()) as { sent?: boolean; id?: string; fallbackGmailWeb?: boolean };
      if (data.sent) {
        registrarEnvio(email, data.id || `server-${agora.getTime()}`);
        return { registrado: true, viaGmailWeb: false };
      }
    }
  } catch {
    /* fallback limpo abaixo */
  }

  baixarPdfEAbrirEmail(email, selecao, finalidade, true);
  registrarEnvio(email, `gmail-web-${agora.getTime()}`);
  return { registrado: true, viaGmailWeb: true };
}

/**
 * Baixa o PDF oficial Konoha.hw imediatamente e abre o Gmail Web (ou app de e-mail)
 * preenchido com destinatário, data da cotação, peças, desempenho e valor total.
 */
export function baixarPdfEAbrirEmail(
  emailDestino: string,
  selecao: Selecao,
  finalidade: Finalidade = 'jogos',
  usarGmailWeb = true,
): string {
  const agora = new Date();
  const dataCurta = agora.toLocaleDateString('pt-BR');
  const nomePdf = baixarPdfOrcamento(selecao, finalidade, agora);
  const assunto = `Orçamento Konoha.hw (${dataCurta}) — Minha Montagem de PC`;
  const corpo =
    montarResumoTextoOrcamento(selecao, finalidade, agora) +
    `\r\n\r\n[Dica: O arquivo "${nomePdf}" acabou de ser salvo no seu dispositivo caso queira anexá-lo a este e-mail.]`;

  const dest = emailDestino.trim();
  if (usarGmailWeb) {
    const url = `https://mail.google.com/mail/?authuser=${encodeURIComponent(dest)}&view=cm&fs=1&to=${encodeURIComponent(dest)}&su=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = `mailto:${encodeURIComponent(dest)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  }
  return nomePdf;
}

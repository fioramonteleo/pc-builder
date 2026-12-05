# Grupo 1 (Desenvolvimento) — Breno Martinho Denis

**Tempo estimado de fala:** 3 minutos · **Papel:** Dev Front-End · Perfil, Segurança & LGPD

## 1. Aba do Perfil e Conta do Usuário
- Implementada nos componentes `MenuConta.tsx`, `AbasConta.tsx`, `FormularioPerfil.tsx`, `Conquistas.tsx`, `Configuracoes.tsx` e `HistoricoEnvios.tsx`.
- **Login com Google (OAuth 2.0):** permite que qualquer usuário conecte sua conta Google em produção para sincronizar dados de perfil e acompanhar sua jornada.
- **4 seções integradas no painel:**
  - **Aba do Perfil:** edição de nome, sobrenome e telefone opcional (com máscara de privacidade e persistência segura em PostgreSQL via `PATCH /api/profile`).
  - **Conquistas:** exibe medalhas e progresso desbloqueados no Quiz e nos mini-games.
  - **Configurações:** controle de áudio, redução de animações, privacidade do telefone, exportação de preferências e logout seguro (`POST /api/auth/logout`).
  - **Histórico de envios:** registra data e identificador dos orçamentos enviados por e-mail.

## 2. Proteção de Dados e Conformidade LGPD
- **Sessão em cookie `HttpOnly`:** nenhum token OAuth sensível fica exposto no `localStorage` do navegador; o cookie `konoha_session` usa `HttpOnly`, `SameSite=Lax` e `Secure` em produção.
- **Criptografia AES-256-GCM (`lib/server/crypto.ts`):** tokens do Google e telefone do perfil são criptografados no servidor com IV aleatório único de 12 bytes e tag de autenticação antes de gravar no banco PostgreSQL.
- **Aviso de privacidade (LGPD) e zero rastreamento:** banner de cookies (`AvisoCookies.tsx`), modal legal completo (`LegalModal.tsx` com Política de Privacidade, Termos, Isenção Comercial e Copyright) e **nenhum script de tracking** (sem Analytics, Meta Pixel ou anúncios).

## 3. Botões Limpar e Desfazer no Montador
- No fluxo de montagem (`Montador.tsx` + `Confirmacao.tsx` + `Avisos.tsx`), ao clicar em **Limpar**, o site exibe um diálogo de confirmação antes de apagar as peças escolhidas, evitando perda acidental.
- Sempre que uma peça é removida ou substituída, aparece o aviso imediato com botão **Desfazer**, restaurando o estado anterior em 1 clique.

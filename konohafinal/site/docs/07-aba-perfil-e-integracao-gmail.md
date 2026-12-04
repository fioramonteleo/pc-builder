# 07 — Aba de Perfil, Conquistas, Configurações e Integração com Gmail

## 1. Painel de Perfil (`MenuConta` & `AbasConta`)
- **Arquivos:** `components/perfil/MenuConta.tsx`, `AbasConta.tsx`, `FormularioPerfil.tsx`, `Conquistas.tsx`, `Configuracoes.tsx`, `HistoricoEnvios.tsx`, `lib/perfil.ts`, `app/api/profile/route.ts`.
- **4 Abas Integradas:**
  1. **Aba do Perfil:** Edição de nome, sobrenome e telefone opcional (mascarado por padrão e salvo criptografado em AES-256-GCM via `PATCH /api/profile`).
  2. **Conquistas:** Visualização das medalhas e progresso do Quiz Ninja e do Mini-game Operação Gabinete.
  3. **Configurações:** Preferências de áudio, redução de animações, avisos de progresso, ocultação de telefone, exportação de preferências em JSON e logout seguro (`POST /api/auth/logout`).
  4. **Histórico de E-mails Enviados:** Registro local de ID e data dos orçamentos enviados.

## 2. Integração com Gmail e Envio de Orçamento em PDF
- **Arquivos:** `components/montador/EnviarResumo.tsx`, `lib/enviarMontagem.ts`, `lib/orcamentoPdf.ts`.
- **Funcionamento:**
  - Detecta automaticamente o e-mail da conta Google autenticada (`useUsuario()`).
  - Um único botão **"✉️ Enviar por e-mail"** solicita o escopo `gmail.send` usando `hint: email` e `prompt: ''` (evitando pedir seleção de conta novamente), monta a mensagem MIME `multipart/mixed` com o resumo técnico no corpo e o **PDF em anexo**, e dispara via Gmail API.
  - Caso a Gmail API não esteja habilitada no projeto Google Cloud (`HTTP 403`), executa fallback automático: baixa o PDF no dispositivo e abre o Gmail Web (`authuser=<email>`) já preenchido para a conta conectada.

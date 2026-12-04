# 06 — Login Google OAuth 2.0, PostgreSQL (Prisma/Neon) e Criptografia AES-256-GCM

## 1. Propósito
Garantir autenticação segura para qualquer conta Google em produção na **Vercel**, eliminando o armazenamento inseguro de tokens no `localStorage`, persistindo usuários e sessões em **PostgreSQL** e cifrando tokens e dados sensíveis com **AES-256-GCM**.

## 2. Arquitetura de Banco de Dados (Prisma + PostgreSQL Pooled)
- **Arquivos:** `prisma/schema.prisma`, `prisma/migrations/20261203173500_init_auth_postgres/migration.sql`, `lib/server/db.ts`.
- **Tabelas:**
  - `users`: `id`, `email`, `name`, `given_name`, `family_name`, `picture`, `google_sub` (único), `phone_encrypted`, `hide_phone`, `created_at`, `updated_at`.
  - `oauth_tokens`: `user_id`, `provider`, `access_token_encrypted`, `refresh_token_encrypted`, `id_token_encrypted`, `scope`, `token_type`, `expires_at`.
  - `sessions`: `user_id`, `token_hash` (HMAC-SHA256), `expires_at`, `user_agent`.
- **Singleton Serverless:** `lib/server/db.ts` reutiliza uma única instância de `PrismaClient` para evitar esgotamento de conexões no Neon/Vercel.

## 3. Criptografia AES-256-GCM
- **Arquivo:** `lib/server/crypto.ts`.
- **Funcionamento:** Utiliza `process.env.ENCRYPTION_KEY` (32 bytes em hex ou base64), gera **IV aleatório único de 12 bytes** por operação e valida a **tag de autenticação GCM de 16 bytes** (`v1:<iv>:<tag>:<ciphertext>`).
- **Dados cifrados antes do banco:** `access_token`, `refresh_token`, `id_token` e `phone`. Nunca descriptografados nem expostos no front-end.

## 4. Fluxo OAuth 2.0 e Rotas de API
- `GET /api/auth/config` — Retorna configuração pública e origem dinâmica (`NEXT_PUBLIC_APP_URL` / `VERCEL_URL` / headers).
- `GET /api/auth/google/start` e `GET /api/auth/google/callback` — Fluxo Authorization Code completo no servidor (quando `GOOGLE_CLIENT_SECRET` está definido).
- `POST /api/auth/google/session` — Valida token GIS direto nos servidores do Google (`tokeninfo` + `userinfo`), grava tokens cifrados no PostgreSQL e emite cookie `konoha_session` (`HttpOnly`, `Secure` em produção, `SameSite=Lax`).
- `GET /api/auth/session` e `POST /api/auth/logout` — Consulta e revogação de sessão no banco.

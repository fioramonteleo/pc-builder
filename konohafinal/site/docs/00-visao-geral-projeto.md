# 00 — Visão Geral do Projeto Konoha Hardware

## 1. Identificação Acadêmica
- **Projeto:** Konoha Hardware — Simulador Interativo de Montagem e Arquitetura de Computadores
- **Instituição:** Centro Universitário de Lins (UniLins) — Curso de Engenharia de Software
- **Disciplina:** Organização de Computadores
- **Professora Orientadora:** Gil Fortunato
- **Líder Geral do Projeto:** Guilherme Zamberse
- **Repositório (Fork Principal):** `https://github.com/fioramonteleo/pc-builder`
- **Ambiente de Produção:** `https://konohahardware.vercel.app`

## 2. Objetivo
O **Konoha Hardware** é uma plataforma web educacional gratuita que une teoria de **Arquitetura e Organização de Computadores** (Von Neumann, barramentos, circuitos lógicos, memória, CPU e E/S) à prática real de escolha, verificação de compatibilidade e montagem de computadores com 191 componentes reais.

## 3. Stack Tecnológica
- **Frontend & Full-Stack:** Next.js 15 (App Router), React 19, TypeScript 5.9, Tailwind CSS 3.4, Framer Motion, GSAP.
- **Renderização 3D & 2D:** Three.js / React Three Fiber (Gabinete 3D e Desmonte) e HTML5 Canvas + Web Audio API (Operação Gabinete 2D, Estrada de Dados, Batalha de PCs, Circuitos Digitais).
- **Backend, Banco & Segurança:** API Routes Next.js (serverless na Vercel), Prisma ORM 6, PostgreSQL (Neon pooled), cookie de sessão `HttpOnly`, criptografia simétrica **AES-256-GCM** e Google OAuth 2.0.

## 4. Índice da Documentação por Utilidade
1. [01 — Montador de PCs, Compatibilidade e Orçamento em PDF](./01-montador-compatibilidade-orcamento-pdf.md)
2. [02 — PC Gamer, PC Trabalho e Visualizador 3D](./02-pcs-prontos-e-visualizador-3d.md)
3. [03 — Central de Aprendizado, Desmonte 3D, Apostila e Quiz Ninja](./03-central-aprendizado-desmonte-e-quiz.md)
4. [04 — Mini-game Operação Gabinete 2D](./04-minigame-operacao-gabinete.md)
5. [05 — Estrada de Dados, Batalha de Computadores e Mini-game Circuit](./05-minigames-estrada-batalha-circuitos.md)
6. [06 — Login Google OAuth 2.0, PostgreSQL e Criptografia AES-256-GCM](./06-login-google-postgresql-criptografia.md)
7. [07 — Aba de Perfil, Conquistas, Configurações e Integração Gmail](./07-aba-perfil-e-integracao-gmail.md)
8. [08 — Conformidade LGPD, Acessibilidade, Contraste WCAG e Riscos Jurídicos](./08-conformidade-lgpd-acessibilidade-juridico.md)

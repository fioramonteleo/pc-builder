# Documento Geral Final — Grupo 1: Desenvolvimento (Konoha Hardware)

## 1. Identificação do Projeto
- **Plataforma:** Konoha Hardware — Simulador Interativo de Montagem e Arquitetura de Computadores
- **URL em Produção (Vercel):** `https://konohahardware.vercel.app`
- **Repositório (Fork Principal):** `https://github.com/fioramonteleo/pc-builder`
- **Instituição / Curso:** Centro Universitário de Lins (UniLins) — Engenharia de Software
- **Disciplina:** Organização de Computadores · **Professora Orientadora:** Gil Fortunato
- **Líder Geral do Projeto:** Guilherme Zamberse
- **Líder do Grupo 1 (Desenvolvimento):** Leonardo Fioramonte de Oliveira

## 2. Resumo Executivo das Entregas do Desenvolvimento
O Grupo 1 (5 integrantes) transformou os requisitos acadêmicos em uma aplicação web full-stack pronta para produção na Vercel, unindo:
- **Catálogo desacoplado de 191 peças reais** (8 categorias, 174 fotografias) com recálculo automático em todo o site sempre que um preço ou especificação é atualizado.
- **13 PCs Prontos** (7 configurações **PC Gamer** + 6 **PC Trabalho** com guia técnico AutoCAD 2D/3D) e **Busca Global** no topo integrada a peças e glossário técnico.
- **Motor de Compatibilidade e Resultado Final** validando soquetes (AM4, AM5, LGA 1200/1700/1851/2011-3), DDR4/DDR5, TDP, fonte, estimativa de FPS, orçamento em PDF e envio por e-mail.
- **Visualizador 3D em Three.js / React Three Fiber** no PC Gamer (com troca das cores do LED e alerta visual de incompatibilidade em 3D) + módulo **Desmonte e Aprenda** sincronizado à rolagem + testes automatizados Playwright.
- **Aba do Perfil e Segurança LGPD:** login Google OAuth 2.0, sessão em cookie `HttpOnly`, PostgreSQL (Prisma/Neon), tokens e telefone criptografados em **AES-256-GCM**, aviso de privacidade LGPD, zero scripts de rastreamento e botões **Limpar** e **Desfazer** com confirmação no montador.
- **Gamificação Educacional:** XP, 8 patentes, maratona, conquistas, Quiz Ninja (12 temas de Organização de Computadores), Apostila T103 para download e 4 mini-games práticos (Operação Gabinete 2D, Estrada de Dados, Batalha de Computadores e Mini-game Circuit).

## 3. Divisão Oficial do Grupo 1 (5 Integrantes · 3 min cada)
1. **Leonardo Fioramonte de Oliveira (Líder):** Visão geral do projeto e 13 PCs prontos, arquitetura Next.js/React/TypeScript com catálogo de 191 peças desacoplado, deploy na Vercel (`https://konohahardware.vercel.app`) e Busca do topo (peças + glossário).
2. **Breno Martinho Denis:** Aba do Perfil (login Google, perfil, conquistas e histórico de envios), proteção de dados (cookie `HttpOnly`, AES-256-GCM, LGPD e zero tracking) e botões Limpar e Desfazer com confirmação no montador.
3. **Edwin Bono Sanches:** Regras de compatibilidade de hardware (soquetes, DDR4/DDR5, TDP, potência da fonte) e tela de resultado final (orçamento, consumo energético e desempenho estimado).
4. **Giovane Betez Romo:** Gamificação — por quê (público de 15 a 24 anos), conceito (XP, patentes, maratona, conquistas e mini-games nos 12 temas da disciplina) e impacto educacional no retorno e prática contínua.
5. **Gabriel Rocha Martins:** Visualizador 3D do PC Gamer com troca das cores do LED, módulo Desmonte e Aprenda (PC 3D com a rolagem), testes automatizados que conferem o site e incompatibilidade no visualizador 3D.

## 4. Documentos Individuais Anexos
Cada integrante possui um PDF explicativo individual (roteiro de 3 minutos + base técnica) anexado junto a este documento geral para facilitar a consolidação final pela liderança geral.

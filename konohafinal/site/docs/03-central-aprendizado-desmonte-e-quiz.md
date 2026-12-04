# 03 — Central de Aprendizado, Desmonte 3D, Apostila e Quiz Ninja

## 1. Propósito
Concentrar todos os recursos pedagógicos de Arquitetura e Organização de Computadores em uma única navegação secundária (`#aprendizado`), preservando o estado do estudante entre atividades.

## 2. Arquivos Principais
- `components/telas/Aprendizado.tsx` — Hub central com barra de sub-abas, painel de patente/XP/K-Coins e botão de download da apostila.
- `components/telas/Aprender.tsx` e `components/sections/*` — Guia visual **Desmonte e Aprenda** com PC 3D sincronizado à rolagem, 12 peças, comparativos e diagrama de fluxo de dados.
- `components/telas/Quiz.tsx`, `components/quiz/MapaProgressoNinja.tsx` e `lib/konoha/quizBanco/*` — **Quiz Ninja** com 12 fases temáticas (660 questões no banco, 240 ativas).
- `public/materiais/Apostila T103 - Arquitetura e Organizacao de Computadores.pdf` — Apostila oficial disponibilizada para download direto na Central de Aprendizado.

## 3. Sistema de Gamificação
- **XP e 8 Patentes:** Evolução desde *Estudante da Academia* até *Hokage* conforme acertos no Quiz e conclusão dos mini-games.
- **K-Coins e Mapa Interativo:** Desbloqueio progressivo das 12 fases de Arquitetura da Computação (CPU, ULA, Cache, Registradores, Barramentos, DMA, Von Neumann).

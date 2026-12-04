# 02 — PC Gamer, PC Trabalho e Visualizador 3D

## 1. Propósito
Oferecer configurações pré-montadas balanceadas por orçamento e finalidade, integradas a um gabinete 3D interativo construído em Three.js / React Three Fiber.

## 2. Arquivos Principais
- `components/telas/PcGamer.tsx` — 7 configurações Gamer (1080p competitivo até 4K Ultra).
- `components/telas/PcTrabalho.tsx` — 6 configurações de Produtividade (Home Office, Dev, AutoCAD, Render 3D / Workstation).
- `components/telas/Prontos.tsx` — Comparativo "Pronto ou Montado?".
- `components/three/GamerChassis3D.tsx` e `components/three/gamer/*` — Cena 3D interativa com câmera livre, visão térmica, efeitos RGB e bancada de montagem.
- `lib/konoha/pcs-prontos.ts` — Definições técnicas das 13 máquinas prontas ligadas dinamicamente ao catálogo de peças.

## 3. Funcionalidades 3D
- **Inspeção 360° e Visão Térmica:** Rotação, zoom e destaque térmico dos componentes internos.
- **Bancada Interativa ("Arrastar e Encaixar"):** Permite desmontar peças para a bancada lateral e reencaixá-las com validação física de ordem e compatibilidade.
- **Personalização em 1 Clique:** Qualquer PC pronto pode ser enviado diretamente para o `#montar` para ajustes e orçamento em PDF.

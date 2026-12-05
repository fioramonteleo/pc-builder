# Grupo 1 (Desenvolvimento) — Gabriel Rocha Martins

**Tempo estimado de fala:** 3 minutos · **Papel:** QA (Testes), Visualizador 3D & Desmonte

## 1. Visualizador 3D do PC Gamer com Troca das Cores do LED
- Construído em **Three.js / React Three Fiber** (`components/three/GamerChassis3D.tsx` e `components/three/gamer/*`).
- Permite girar o gabinete em 360°, inspecionar os componentes internos, alternar a **visão térmica** e personalizar em tempo real as **cores e efeitos dos LEDs RGB** das ventoinhas e memórias.

## 2. Incompatibilidade no Visualizador 3D
- Na bancada interativa 3D ("arrastar e encaixar"), o usuário pode desmontar componentes e tentar encaixá-los nos slots da placa-mãe.
- Quando uma peça é **incompatível** (ou fora da ordem física correta de montagem), o visualizador 3D **recusa o encaixe imediatamente** e destaca o erro com explicação técnica clara, reforçando visualmente a regra de hardware.

## 3. Desmonte e Aprenda (PC 3D com a Rolagem)
- Módulo educativo (`components/telas/Aprender.tsx` + `components/sections/*`) onde o computador 3D se desmonta suavemente conforme o usuário rola a página.
- Apresenta 12 peças fundamentais do computador com explicações didáticas, comparativos e diagrama animado de fluxo de dados.

## 4. Testes Automatizados que Conferem o Site
- Em uma frase: *mantemos uma suíte automatizada com **Playwright** (`tests/fluxos.mjs`) que abre o site em um navegador real e verifica automaticamente a montagem completa, incompatibilidades, busca, quiz, perfil e responsividade no celular para garantir que nada quebre antes de publicar.*

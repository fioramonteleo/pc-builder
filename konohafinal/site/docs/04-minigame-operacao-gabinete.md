# 04 — Mini-game Operação Gabinete 2D

## 1. Propósito
Ensinar diagnóstico e manutenção prática de hardware em um jogo 2D de plataforma dentro de um gabinete de computador, com 5 ordens de serviço reais e modo exploração livre pós-campanha.

## 2. Arquivos Principais
- `components/telas/Jogo.tsx` — Wrapper React integrado ao sistema de XP, K-Coins, conquistas e tela cheia.
- `public/prototipo-gabinete-2d.html` — Host do canvas 2D (`1024×576`).
- `public/hardware-quest/game.js` — Motor físico 2D, animações, câmera panorâmica, PDA de diagnóstico e comunicação `postMessage`.
- `public/hardware-quest/fases.js` — Dados das 5 fases e 8 conquistas.
- `public/hardware-quest/audio.js` — Motor de efeitos sonoros 100% sintetizado em Web Audio API.

## 3. Mecânicas Implementadas
- **5 Ordens de Serviço:** Fonte de energia, Memória RAM, Pasta térmica/Refrigeração, Placa de Vídeo (GPU) e Armazenamento NVMe.
- **Controles:** `A/D` + `Shift` (corrida estilizada), `Espaço` / `W/S` (pulo e escalada em cabos), `E` (interagir), `1–6`/`Q` (ferramentas), `H`/`I`/`Esc` (dica, raio-X, pausa).
- **Modo Exploração Livre + Periféricos:** Após concluir as 5 fases, o jogador pode sair pela ventoinha frontal e explorar a mesa gamer estendida com acompanhamento suave de câmera (Deskpad XL, Teclado Mecânico RGB interativo, Monitor 165Hz, Mouse, Headset e easter egg da Raposa de 9 Caudas).

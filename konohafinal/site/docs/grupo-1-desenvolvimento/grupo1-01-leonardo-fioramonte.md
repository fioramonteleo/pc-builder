# Grupo 1 (Desenvolvimento) — Leonardo Fioramonte de Oliveira (Líder)

**Tempo estimado de fala:** 3 minutos · **Papel:** Líder de Desenvolvimento

## 1. Visão Geral do Projeto e 13 PCs Prontos
- O **Konoha Hardware** resolve uma dor real de quem estuda hardware ou quer montar um PC sem errar: explica cada peça de forma visual, filtra automaticamente compatibilidade e mostra preço e desempenho antes da compra.
- **Telas principais:** Início, PC Gamer, PC Trabalho, Monte seu PC, Aprendizado (Desmonte 3D, Quiz, Mini-games e Apostila T103) e Sobre o Projeto.
- **13 PCs Prontos:** 7 máquinas **PC Gamer** (1080p competitivo até 4K Ultra) e 6 máquinas **PC Trabalho** (Home Office, Programação, AutoCAD 2D/3D e Workstation), todas ordenadas por orçamento e prontas para personalização em 1 clique no montador.

## 2. Arquitetura (Next.js, React e TypeScript)
- Construído com **Next.js 15 (App Router)**, **React 19** e **TypeScript 5.9** em modo estrito (`strict: true`).
- **Separação de responsabilidades:** o catálogo de **191 peças reais** (`lib/konoha/pecas.ts`) e as regras de negócio (`compatibilidade.ts`, `desempenho.ts`, `pcs-prontos.ts`) ficam totalmente separados da camada de interface (`components/`).
- **Benefício prático:** alterar o preço ou especificação de uma única peça recalcula automaticamente os 13 PCs prontos, os filtros do montador, o orçamento em PDF e o gráfico de custos do site inteiro.

## 3. Deploy em Produção na Vercel
- A aplicação está publicada e acessível em tempo real na **Vercel**: `https://konohahardware.vercel.app`.
- Integração contínua ligada ao GitHub + banco **PostgreSQL serverless (Neon)** com Prisma ORM e variáveis de ambiente protegidas.

## 4. Busca Global do Topo (Peças e Glossário)
- Componente `components/BuscaGlobal.tsx` acessível de qualquer tela.
- **Demonstração sugerida ao vivo:**
  1. Digitar o nome de uma peça (ex.: `Ryzen 5` ou `RTX 4060`) para ir direto ao componente.
  2. Digitar um termo técnico (ex.: `VRAM`) para abrir imediatamente a explicação didática no glossário.

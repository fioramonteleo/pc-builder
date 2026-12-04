# 01 — Montador de PCs, Compatibilidade e Orçamento em PDF

## 1. Propósito
Guiar o usuário passo a passo na montagem de um computador completo (8 etapas) garantindo que nenhuma peça incompatível seja combinada, além de gerar orçamento em PDF com data e resumo técnico.

## 2. Arquivos Principais
- `components/telas/Montar.tsx` — Tela principal da aba `#montar`.
- `components/montador/Montador.tsx` — Wizard de 8 etapas (CPU, Placa-Mãe, RAM, GPU, Armazenamento, Fonte, Refrigeração, Gabinete).
- `components/montador/ConferirPecas.tsx` — Verificador avulso de compatibilidade ("Conferir minhas peças").
- `components/montador/Resultado.tsx` — Relatório final com preço total, estimativa de FPS, consumo elétrico e divisão percentual de custos.
- `lib/konoha/pecas.ts` — Catálogo com 191 peças reais e 174 fotos.
- `lib/konoha/compatibilidade.ts` — Motor de regras físicas, elétricas e térmicas.
- `lib/konoha/desempenho.ts` — Estimativa de FPS (1080p/1440p) e gargalos.
- `lib/orcamentoPdf.ts` — Gerador nativo de PDF A4 (zero dependências externas).

## 3. Regras de Compatibilidade Validadas
- **Soquetes de CPU/Placa-Mãe:** AM4, AM5, LGA 1200, LGA 1700, LGA 1851, LGA 2011-3.
- **Memória RAM:** Validação DDR4 vs DDR5 e limite de módulos.
- **Energia (PSU):** Soma de TDP/consumo estimado com margem de segurança para recomendar potência mínima da fonte.
- **Espaço físico e refrigeração:** Validação de formato de gabinete e TDP térmico do cooler.

## 4. Geração de Orçamento em PDF
O módulo `lib/orcamentoPdf.ts` monta um documento PDF 1.4 diretamente no navegador contendo:
- Cabeçalho **KONOHA.HW** com data e hora da cotação.
- Lista completa das peças escolhidas com preço unitário de referência.
- Estimativa de desempenho/FPS, consumo em Watts e valor total à vista.

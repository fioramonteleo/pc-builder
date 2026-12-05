# Grupo 1 (Desenvolvimento) — Edwin Bono Sanches

**Tempo estimado de fala:** 3 minutos · **Papel:** Dev de Lógica · Compatibilidade & Resultado Final

## 1. Motor de Regras de Compatibilidade (`lib/konoha/compatibilidade.ts`)
- Garante que o usuário nunca monte um computador que não encaixe fisicamente ou não ligue por falta de energia.
- **Validações automáticas executadas em tempo real:**
  - **Soquete CPU × Placa-Mãe:** valida 6 plataformas reais (`AM4`, `AM5`, `LGA 1200`, `LGA 1700`, `LGA 1851` e `LGA 2011-3`).
  - **Geração de Memória RAM:** bloqueia combinação incorreta entre módulos `DDR4` e `DDR5` conforme o padrão suportado pela placa-mãe.
  - **Consumo Elétrico e Fonte (PSU):** soma o consumo estimado (TDP de CPU + GPU + sistema) e recomenda potência mínima de fonte com margem de segurança.
  - **Refrigeração e Espaço Físico:** verifica capacidade térmica do cooler frente ao TDP do processador e compatibilidade estrutural com o gabinete.
- **Verificador avulso ("Conferir minhas peças"):** permite testar peças de fora do catálogo com explicação clara do motivo técnico de cada incompatibilidade.

## 2. Tela de Resultado Final (`components/montador/Resultado.tsx` & `lib/konoha/desempenho.ts`)
- Consolida as 8 peças selecionadas em um relatório claro e didático:
  - **Orçamento total à vista** com gráfico de distribuição percentual de custos por componente ("Para onde vai o dinheiro").
  - **Estimativa de desempenho (FPS):** projeção didática para jogos em 1080p/1440p e perfil de produtividade, destacando eventuais gargalos ou limitações de forma transparente.
  - **Consumo em Watts e recomendação de fonte.**
  - **Exportação em PDF (`lib/orcamentoPdf.ts`) e envio por e-mail:** gera o orçamento oficial **KONOHA.HW** com data da cotação, lista de peças e valor total.

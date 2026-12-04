# 08 — Conformidade LGPD, Acessibilidade, Contraste WCAG e Riscos Jurídicos

## 1. Cobertura dos 17 Itens de Conformidade
Implementados via `components/LegalModal.tsx`, `components/AvisoCookies.tsx`, `components/Footer.tsx`, `components/LoginGoogle.tsx` e `app/globals.css`:

1. **Política de Privacidade:** Modal dedicado acessível pelo rodapé, banner de cookies e tela de login.
2. **Termos de Serviço:** Regras de uso gratuito e educacional claramente descritas.
3. **Aviso de Cookies:** Banner não intrusivo informando o uso exclusivo do cookie `HttpOnly` de sessão.
4. **Política de Reembolso:** Esclarecimento explícito de que o site não realiza vendas nem cobra pagamentos.
5. **Formulários na LGPD:** Aviso de transparência e consentimento nos fluxos de login e perfil.
6. **Só Dados Necessários:** Minimização de dados (`sub`, nome, e-mail, foto pública e telefone opcional).
7. **Scripts de Tracking:** Zero trackers externos (sem Analytics, Meta Pixel ou anúncios).
8. **Acessibilidade:** Landmarks semânticos (`header`, `main`, `nav`, `footer`, `aside`), `aria-label`, `role="dialog"` / `tablist` / `alert`, redução de animações.
9. **Alt nas Imagens:** Auditoria completa garantindo `alt` descritivo em 100% das tags `<img>`.
10. **Contraste Corrigido:** Tokens escurecidos em `app/globals.css` (`--fg2: #26221f`, `--muted: #524b45`, `--lilac: #9a2f05`, contraste ≥ 7:1 WCAG AAA) e correção de badges laranja/verde/âmbar em `Jogo.tsx`, `BatalhaComputadores.tsx`, `Quiz.tsx`, `Equipe.tsx` e `PcTrabalho.tsx`.
11. **Navegação por Teclado:** `:focus-visible` nítido, link "Pular para o conteúdo", `useFocusTrap` em modais e fechamento via `Esc`.
12. **Sem Avaliações Falsas:** Ausência total de depoimentos ou notas fictícias.
13. **Sem Promessas Falsas:** Preços claramente rotulados como referência e FPS como estimativa didática.
14. **Copyright das Imagens:** Isenção explícita reconhecendo marcas de fabricantes (AMD/Intel/NVIDIA etc.), consentimento nas fotos da equipe e homenagem acadêmica sem fins comerciais.
15. **Dados da Instituição/Projeto:** Identificação clara no rodapé e na aba Sobre o Projeto (UniLins · Engenharia de Software · Disciplina: Organização de Computadores · Orientação: Prof.ª Gil Fortunato).
16. **Conformidade LGPD (Lei 13.709/2018):** Direitos do Art. 18 (acesso, correção, exportação, revogação) + criptografia AES-256-GCM.
17. **Riscos Jurídicos Mitigados:** Cláusula de uso estritamente acadêmico, não comercial e informativo.

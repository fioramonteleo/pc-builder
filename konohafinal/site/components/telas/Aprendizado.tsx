'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { abrirModalLogin, useUsuario } from '@/lib/auth';
import { calcularNivelEProgressoXP, useProgressoQuiz } from '@/lib/konoha/quizProgresso';
import { PARTS } from '@/lib/parts';
import { irPara, rolarPara, useRota } from '@/lib/rotas';
import { scene, setScene, useSceneState, type Phase } from '@/lib/store';
import LojaKcoins from '@/components/aprendizado/LojaKcoins';
import RankingTurma from '@/components/aprendizado/RankingTurma';

function CarregandoModulo({ nome }: { nome: string }) {
  return (
    <div className="gutter tela" role="status">
      <p className="mx-auto max-w-[1180px] text-[0.95rem] text-[var(--muted)]">Carregando {nome}…</p>
    </div>
  );
}

const Aprender = dynamic(() => import('@/components/telas/Aprender'), {
  loading: () => <CarregandoModulo nome="Desmonte e Aprenda" />,
});
const Quiz = dynamic(() => import('@/components/telas/Quiz'), {
  loading: () => <CarregandoModulo nome="Quiz de Hardware" />,
});
const Jogo = dynamic(() => import('@/components/telas/Jogo'), {
  loading: () => <CarregandoModulo nome="Mini-game Operação Gabinete" />,
});
const EstradaDeDados = dynamic(() => import('@/components/telas/EstradaDeDados'), {
  loading: () => <CarregandoModulo nome="Mini-game Estrada de Dados" />,
});
const BatalhaComputadores = dynamic(() => import('@/components/telas/BatalhaComputadores'), {
  loading: () => <CarregandoModulo nome="Batalha de Computadores" />,
});

const CircuitGame = dynamic(() => import('@/components/circuitos/CircuitGame'), { loading: () => <CarregandoModulo nome="Mini-game Circuit" /> });

export type AbaAprendizado = 'central' | 'desmonte' | 'quiz' | 'jogo' | 'estrada' | 'batalha' | 'circuitos';

const ABAS_SECUNDARIAS: { id: AbaAprendizado; hash: string; rotulo: string; resumo: string }[] = [
  { id: 'central', hash: 'aprendizado', rotulo: 'Central de Aprendizado', resumo: 'Visão geral dos módulos' },
  { id: 'desmonte', hash: 'aprender', rotulo: 'Desmonte e Aprenda', resumo: 'Anatomia 3D do PC' },
  { id: 'quiz', hash: 'quiz', rotulo: 'Quiz', resumo: 'Exame Ninja de Hardware' },
  { id: 'jogo', hash: 'jogo', rotulo: 'Mini-game Gabinete', resumo: 'Operação Gabinete 2D' },
  { id: 'estrada', hash: 'estrada-dados', rotulo: 'Mini-game Barramentos', resumo: 'Estrada de Dados' },
  { id: 'batalha', hash: 'batalha', rotulo: 'Batalha de PCs', resumo: 'Duelo comparativo de hardware' },
  { id: 'circuitos', hash: 'circuitos', rotulo: 'Mini-game Circuit', resumo: 'Laboratório de circuitos digitais' },
];

function abaDaRota(tela: string, ancora: string): AbaAprendizado {
  if (tela === 'circuitos' || ancora === 'circuitos') return 'circuitos';
  if (tela === 'quiz' || ancora === 'quiz') return 'quiz';
  if (tela === 'batalha' || ['batalha', 'batalha-pcs', 'batalha-computadores'].includes(ancora)) return 'batalha';
  if (tela === 'estrada-dados' || ancora === 'estrada-dados' || ancora === 'corrida-barramentos') return 'estrada';
  if (tela === 'jogo' || ['jogo', 'minigame', 'arcade', 'operacao-gabinete'].includes(ancora)) return 'jogo';
  if (
    tela === 'aprender' ||
    ['aprender', 'desmonte', 'hero', 'explode', 'comparar', 'conexoes', 'resumo'].includes(ancora) ||
    ancora.startsWith('part-')
  ) {
    return 'desmonte';
  }
  return 'central';
}

export default function Aprendizado() {
  const { tela, ancora } = useRota();
  const abaInicial = abaDaRota(tela, ancora);
  const [aba, setAba] = useState<AbaAprendizado>(abaInicial);

  // Rastreia quais módulos já foram abertos para mantê-los montados no DOM e preservar 100% do estado
  const [montados, setMontados] = useState<Record<Exclude<AbaAprendizado, 'central'>, boolean>>(() => ({
    desmonte: abaInicial === 'desmonte',
    quiz: abaInicial === 'quiz',
    jogo: abaInicial === 'jogo',
    estrada: abaInicial === 'estrada',
    batalha: abaInicial === 'batalha',
    circuitos: abaInicial === 'circuitos',
  }));

  // Preserva posição de rolagem e estado da cena 3D ao sair e voltar para "Desmonte e Aprenda"
  const scrollDesmonteRef = useRef<number>(0);
  const cenaDesmonteRef = useRef<{ explode: number; phase: Phase; active: number } | null>(null);
  const abaAnteriorRef = useRef<AbaAprendizado>(abaInicial);

  const usuario = useUsuario();
  const progresso = useProgressoQuiz(usuario?.email);
  const infoNivel = calcularNivelEProgressoXP(progresso.totalXp);
  const { active: pecaAtiva3D, phase: fase3D } = useSceneState();

  const temasConcluidos = Object.keys(progresso.temas || {}).length;
  const conquistasJogo = Object.keys(progresso.conquistasJogo || {}).length;

  // Sincroniza quando a rota hash muda (ex.: busca global, "Entenda esta peça" #part-cpu, botões Voltar/Avançar)
  useEffect(() => {
    const novaAba = abaDaRota(tela, ancora);
    setAba((atual) => {
      if (atual === 'desmonte' && novaAba !== 'desmonte' && typeof window !== 'undefined') {
        scrollDesmonteRef.current = window.scrollY;
        cenaDesmonteRef.current = { explode: scene.explode, phase: scene.phase, active: scene.active };
      }
      return novaAba;
    });
    if (novaAba !== 'central') {
      setMontados((m) => (m[novaAba] ? m : { ...m, [novaAba]: true }));
    }
  }, [tela, ancora]);

  // Restaura ou posiciona a rolagem ao alternar entre as abas internas
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const anterior = abaAnteriorRef.current;
    abaAnteriorRef.current = aba;

    if (aba === 'desmonte') {
      const ehAncoraInterna =
        ancora && (ancora.startsWith('part-') || ['explode', 'comparar', 'conexoes', 'resumo', 'hero'].includes(ancora));
      const t = window.setTimeout(() => {
        if (ehAncoraInterna) {
          rolarPara(ancora);
        } else if (anterior !== 'desmonte' && scrollDesmonteRef.current > 0) {
          if (cenaDesmonteRef.current) {
            scene.explode = cenaDesmonteRef.current.explode;
            setScene({ phase: cenaDesmonteRef.current.phase, active: cenaDesmonteRef.current.active });
          }
          window.scrollTo({ top: scrollDesmonteRef.current });
        }
      }, 70);
      return () => window.clearTimeout(t);
    } else if (anterior !== aba) {
      window.scrollTo({ top: 0 });
    }
  }, [aba, ancora]);

  const selecionarAba = useCallback(
    (nova: AbaAprendizado) => {
      if (aba === 'desmonte' && nova !== 'desmonte' && typeof window !== 'undefined') {
        scrollDesmonteRef.current = window.scrollY;
        cenaDesmonteRef.current = { explode: scene.explode, phase: scene.phase, active: scene.active };
      }
      if (nova !== 'central') {
        setMontados((m) => (m[nova] ? m : { ...m, [nova]: true }));
      }
      setAba(nova);
      const item = ABAS_SECUNDARIAS.find((a) => a.id === nova)!;
      irPara(item.hash);
    },
    [aba],
  );

  return (
    <div className="relative">
      {/* Navegação Secundária Discreta e Integrada */}
      <div className="gutter sticky top-16 z-30 border-b border-[var(--line)] bg-[rgba(255,255,255,0.92)] py-2.5 backdrop-blur-[8px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2">
          <nav aria-label="Atividades de Aprendizado" className="flex flex-wrap items-center gap-1.5">
            <span className="mono mr-1.5 hidden text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--lilac)] sm:inline">
              Aprendizado:
            </span>
            <div className="segmentado !rounded-2xl sm:!rounded-full" role="tablist" aria-label="Modalidades de Aprendizado">
              {ABAS_SECUNDARIAS.map((item) => {
                const ativo = aba === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`tab-aprendizado-${item.id}`}
                    aria-selected={ativo}
                    aria-pressed={ativo}
                    onClick={() => selecionarAba(item.id)}
                    className={`transition-colors ${
                      ativo ? 'bg-[#111] text-white' : 'text-[var(--fg2)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {item.rotulo}
                  </button>
                );
              })}
            </div>
          </nav>

          {aba !== 'central' ? (
            <button
              type="button"
              onClick={() => selecionarAba('central')}
              className="btn btn-secundario btn-pequeno"
            >
              ← Voltar à Central de Aprendizado
            </button>
          ) : (
            <div className="mono hidden items-center gap-3 text-[0.75rem] text-[var(--muted)] md:flex">
              <span>
                {infoNivel.dadosPatente.emoji} <strong className="text-[var(--fg)]">{infoNivel.dadosPatente.nome}</strong>
              </span>
              <span>·</span>
              <span className="tnum font-bold text-[var(--lilac)]">{progresso.totalXp.toLocaleString('pt-BR')} XP</span>
              <span>·</span>
              <span className="tnum font-bold text-[var(--fg)]">{(progresso.kcoins || 0).toLocaleString('pt-BR')} K-Coins</span>
            </div>
          )}
        </div>
      </div>

      {/* VISÃO 0: CENTRAL DE APRENDIZADO */}
      <div
        role="tabpanel"
        aria-labelledby="tab-aprendizado-central"
        className={aba === 'central' ? 'block' : 'hidden'}
      >
        <div className="gutter tela">
          <div className="mx-auto max-w-[1180px]">
            {/* Cabeçalho Temático Konoha Hardware */}
            <header className="relative overflow-hidden rounded-[26px] border border-[var(--line)] bg-[var(--ink)] p-6 sm:p-9">
              <div className="bg-pcb pointer-events-none absolute inset-0 opacity-60" aria-hidden />
              <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
                <div>
                  <span className="eyebrow">Academia Ninja · Central de Aprendizado</span>
                  <h1 className="titulo-tela mt-2">
                    Aprenda hardware <span className="text-gradient">explorando, testando e consertando.</span>
                  </h1>
                  <p className="subtitulo-tela mt-3">
                    Reunimos as seis modalidades educacionais da <strong>Konoha Hardware</strong> em um único ambiente. Alterne livremente entre a desmontagem 3D, o Quiz de Arquitetura, os mini-games práticos e a Batalha de Computadores sem perder seu progresso.
                  </p>

                  {/* Material de Apoio — Download da Apostila Oficial */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(17,17,17,0.14)] bg-white/95 px-4 py-3 shadow-xs">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]"
                        aria-hidden
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <path d="M12 18v-6" />
                          <path d="m9 15 3 3 3-3" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <span className="mono block text-[0.66rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
                          Material de Estudo (PDF)
                        </span>
                        <p className="text-[0.86rem] font-bold leading-snug text-[var(--fg)]">
                          Apostila T103 — Arquitetura e Organização de Computadores
                        </p>
                      </div>
                    </div>
                    <a
                      href="/materiais/Apostila%20T103%20-%20Arquitetura%20e%20Organizacao%20de%20Computadores.pdf"
                      download="Apostila T103 - Arquitetura e Organizacao de Computadores.pdf"
                      className="btn btn-primario btn-pequeno inline-flex shrink-0 items-center gap-2"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span>Baixar Apostila</span>
                    </a>
                  </div>
                </div>

                {/* Painel Resumo Ninja do Estudante */}
                <div className="cartao relative overflow-hidden border-[1.5px] border-[#111] bg-white p-5 shadow-[5px_5px_0_var(--violet)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.12)] text-2xl"
                        aria-hidden
                      >
                        {infoNivel.dadosPatente.emoji}
                      </span>
                      <div>
                        <span className="mono block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--lilac)]">
                          Patente Ninja · Nível {infoNivel.nivel}
                        </span>
                        <strong className="display block text-[1.05rem] font-[800] text-[var(--fg)]">
                          {infoNivel.dadosPatente.nome}
                        </strong>
                      </div>
                    </div>
                    {!usuario && (
                      <button
                        type="button"
                        onClick={abrirModalLogin}
                        className="btn btn-secundario btn-pequeno shrink-0"
                      >
                        Salvar na nuvem
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[var(--line)] bg-[var(--ink)] p-3 text-center">
                    <div>
                      <span className="mono block text-[0.64rem] uppercase tracking-wider text-[var(--muted)]">XP Total</span>
                      <strong className="tnum text-[0.95rem] font-extrabold text-[var(--lilac)]">
                        {progresso.totalXp.toLocaleString('pt-BR')}
                      </strong>
                    </div>
                    <div className="border-x border-[var(--line)]">
                      <span className="mono block text-[0.64rem] uppercase tracking-wider text-[var(--muted)]">K-Coins</span>
                      <strong className="tnum text-[0.95rem] font-extrabold text-[var(--fg)]">
                        {(progresso.kcoins || 0).toLocaleString('pt-BR')} K
                      </strong>
                    </div>
                    <div>
                      <span className="mono block text-[0.64rem] uppercase tracking-wider text-[var(--muted)]">Conquistas</span>
                      <strong className="tnum text-[0.95rem] font-extrabold text-[var(--fg)]">
                        {conquistasJogo}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Cards das 3 Modalidades de Aprendizagem */}
            <section className="mt-10" aria-labelledby="titulo-modalidades">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="eyebrow">Escolha sua modalidade</span>
                  <h2 id="titulo-modalidades" className="mt-1 text-[1.35rem] font-extrabold text-[var(--fg)]">
                    Seis formas complementares de dominar um PC
                  </h2>
                </div>
                <p className="text-[0.86rem] text-[var(--muted)]">
                  O progresso é mantido ao alternar entre as abas acima.
                </p>
              </div>

              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {/* CARD 1: DESMONTE E APRENDA */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z" />
                          <path d="M4 7.4 12 12l8-4.6M12 12v9.2" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 01 · 3D
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Desmonte e Aprenda
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Um computador em 3D se desmonta peça por peça enquanto você explora. Entenda a função de cada componente com analogias diretas, comparativos práticos e diagrama de fluxo de dados.
                    </p>

                    <ul className="lista-pontos mt-4 space-y-1.5 text-[0.84rem] text-[var(--fg2)]">
                      <li>{PARTS.length} componentes em visão explodida 3D</li>
                      <li>Analogias práticas, especificações e dicas de compra</li>
                      <li>Comparativo lado a lado e fluxo de comunicação</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4">
                    <div className="mb-3 flex items-center justify-between text-[0.78rem] text-[var(--muted)]">
                      <span>Estado da sessão:</span>
                      <strong className="font-semibold text-[var(--fg)]">
                        {montados.desmonte
                          ? pecaAtiva3D >= 0
                            ? `Em foco: ${PARTS[pecaAtiva3D]?.name}`
                            : `Cena 3D ativa (${fase3D})`
                          : 'Pronto para explorar'}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('desmonte')}
                      className="btn btn-primario w-full"
                    >
                      {montados.desmonte ? 'Continuar Desmonte e Aprenda →' : 'Abrir Desmonte e Aprenda →'}
                    </button>
                  </div>
                </article>

                {/* CARD 2: QUIZ DE HARDWARE */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <circle cx="12" cy="12" r="9.5" />
                          <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.9-2.6 2.3-2.6 4" />
                          <path d="M12 17.6v.1" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 02 · Exame Ninja
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Quiz de Hardware
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Teste seus conhecimentos em 12 trilhas temáticas de Arquitetura de Computadores ou encare a Maratona Ninja. Cada resposta certa concede XP para elevar sua patente em Konoha.
                    </p>

                    <ul className="lista-pontos mt-4 space-y-1.5 text-[0.84rem] text-[var(--fg2)]">
                      <li>12 temas técnicos + Maratona de 10 questões (+500 XP)</li>
                      <li>Feedback imediato com explicação didática detalhada</li>
                      <li>Progressão de patentes: de Estudante até Hokage</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4">
                    <div className="mb-3 flex items-center justify-between text-[0.78rem] text-[var(--muted)]">
                      <span>Progresso no Quiz:</span>
                      <strong className="tnum font-semibold text-[var(--fg)]">
                        {temasConcluidos}/12 temas · {progresso.taxaAcertosGeral}% acerto
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('quiz')}
                      className="btn btn-primario w-full"
                    >
                      {montados.quiz ? 'Continuar Quiz de Hardware →' : 'Iniciar Quiz de Hardware →'}
                    </button>
                  </div>
                </article>

                {/* CARD 3: MINI-GAME OPERAÇÃO GABINETE */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <rect x="2" y="6" width="20" height="12" rx="3" />
                          <path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 03 · Simulador 2D
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Mini-game · Operação Gabinete
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Entre no gabinete em visão lateral 2D com o técnico ninja. Escale cabos, utilize ferramentas de bancada, analise a telemetria e solucione 5 ordens de serviço reais de manutenção.
                    </p>

                    <ul className="lista-pontos mt-4 space-y-1.5 text-[0.84rem] text-[var(--fg2)]">
                      <li>5 fases: Energia, Memória, Temperatura, GPU e SSD</li>
                      <li>Inventário de ferramentas, lente de zoom e telemetria real</li>
                      <li>Recompensas em XP, K-Coins e conquistas técnicas</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4">
                    <div className="mb-3 flex items-center justify-between text-[0.78rem] text-[var(--muted)]">
                      <span>Conquistas de bancada:</span>
                      <strong className="tnum font-semibold text-[var(--fg)]">
                        {Object.keys(progresso.conquistasJogo || {}).filter(id=>!id.startsWith('chakra-')).length} desbloqueadas
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('jogo')}
                      className="btn btn-primario w-full"
                    >
                      {montados.jogo ? 'Continuar Operação Gabinete →' : 'Jogar Operação Gabinete →'}
                    </button>
                  </div>
                </article>

                {/* CARD 4: MINI-GAME ESTRADA DE DADOS (BARRAMENTOS) */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M4 19 9 5M20 19l-5-14M12 6v2M12 11v2M12 16v3" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 04 · Barramentos
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Mini-game · Estrada de Dados
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Domine os barramentos do computador em <strong>Estrada de Dados: A Corrida dos Barramentos</strong>. Compare ISA, PCI e PCI Express na prática controlando faixas, clock e vazão sem causar gargalos.
                    </p>

                    <ul className="lista-pontos mt-4 space-y-1.5 text-[0.84rem] text-[var(--fg2)]">
                      <li>Largura de barramento (faixas), clock e pistas PCIe</li>
                      <li>Missões práticas com simulação de pacotes CPU ↔ RAM</li>
                      <li>Recompensas integradas em XP, K-Coins e conquistas</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4">
                    <div className="mb-3 flex items-center justify-between text-[0.78rem] text-[var(--muted)]">
                      <span>Modalidade:</span>
                      <strong className="font-semibold text-[var(--fg)]">
                        {montados.estrada ? 'Rodovia de barramentos ativa' : 'Pronto para correr'}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('estrada')}
                      className="btn btn-primario w-full"
                    >
                      {montados.estrada ? 'Continuar Estrada de Dados →' : 'Jogar Estrada de Dados →'}
                    </button>
                  </div>
                </article>

                {/* CARD 5: BATALHA DE COMPUTADORES */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2" />
                          <path d="M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 05 · Arena Comparativa
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Batalha de Computadores
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Coloque dois PCs frente a frente em desafios prontos (como <strong>8 GB vs 16 GB RAM</strong> ou <strong>Xeon + RX 580 vs Ryzen moderno</strong>) ou monte seu próprio confronto. Assista à montagem, aperte <strong>BATALHAR</strong> e entenda de forma rápida quem venceu e por quê.
                    </p>

                    <ul className="lista-pontos mt-4 grid gap-1.5 text-[0.84rem] text-[var(--fg2)] sm:grid-cols-3">
                      <li>6 duelos prontos + modo personalizado com catálogo real</li>
                      <li>Animação cartoon de confronto e veredito em 5 rounds</li>
                      <li>Explicações expansíveis &ldquo;Entenda por quê&rdquo; e bônus de XP</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    <div className="mb-3 flex items-center gap-2 text-[0.78rem] text-[var(--muted)] sm:mb-0">
                      <span>Modalidade:</span>
                      <strong className="font-semibold text-[var(--fg)]">
                        {montados.batalha ? 'Arena aberta' : 'Pronto para duelar'}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('batalha')}
                      className="btn btn-primario w-full sm:w-auto"
                    >
                      {montados.batalha ? 'Voltar à Batalha de PCs →' : 'Entrar na Batalha de PCs →'}
                    </button>
                  </div>
                </article>
                {/* CARD 6: MINI-GAME CIRCUIT */}
                <article className="cartao neon-hover group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <rect x="6" y="6" width="12" height="12" rx="2" />
                          <path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" />
                          <path d="m13 8-3 4h4l-3 4" />
                        </svg>
                      </span>
                      <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--lilac)]">
                        Módulo 06 · Engenharia Digital
                      </span>
                    </div>

                    <h3 className="display mt-5 text-[1.25rem] font-[800] text-[var(--fg)]">
                      Mini-game Circuit
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--fg2)]">
                      Monte circuitos digitais em uma bancada interativa, conecte portas lógicas e descubra como a <strong>CPU realiza somas binárias</strong> a partir de sinais de 0 e 1.
                    </p>

                    <ul className="lista-pontos mt-4 space-y-1.5 text-[0.84rem] text-[var(--fg2)]">
                      <li>4 missões: lógica combinacional e somadores binários</li>
                      <li>PCB interativo, tabela-verdade e Sandbox de circuitos</li>
                      <li>Até 900 XP e conquistas integradas ao perfil Konoha</li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[var(--line)] pt-4">
                    <div className="mb-3 flex items-center justify-between text-[0.78rem] text-[var(--muted)]">
                      <span>Missões concluídas:</span>
                      <strong className="tnum font-semibold text-[var(--fg)]">
                        {[1, 2, 3, 4].filter((fase) => Boolean(progresso.conquistasJogo?.[`chakra-phase-${fase}`])).length}/4
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => selecionarAba('circuitos')}
                      className="btn btn-primario w-full"
                    >
                      {montados.circuitos ? 'Continuar Mini-game Circuit →' : 'Jogar Mini-game Circuit →'}
                    </button>
                  </div>
                </article>
              </div>
            </section>

            {/* Loja de K-Coins para Skins 3D e Mesa 2D */}
            <LojaKcoins />

            {/* Ranking da Turma (Leaderboard ao vivo via PostgreSQL) */}
            <RankingTurma />

            {/* Rodapé complementar da Central: ponte para Montador e Glossário */}
            <section className="mt-12 rounded-[22px] border border-[var(--line)] bg-[var(--ink)] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
              <div>
                <h3 className="text-[1.05rem] font-bold text-[var(--fg)]">
                  Pronto para colocar o aprendizado em prática?
                </h3>
                <p className="mt-1 text-[0.88rem] text-[var(--fg2)]">
                  Use o montador com verificação automática de compatibilidade ou consulte o glossário técnico de termos.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-0 shrink-0">
                <a href="#montar" className="btn btn-escuro btn-pequeno">
                  Monte seu PC →
                </a>
                <a href="#duvidas" className="btn btn-secundario btn-pequeno">
                  Dúvidas e Glossário
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* VISÃO 1: DESMONTE E APRENDA (Preservado no DOM após aberto) */}
      {montados.desmonte && (
        <div
          role="tabpanel"
          aria-labelledby="tab-aprendizado-desmonte"
          className={aba === 'desmonte' ? 'block' : 'hidden'}
        >
          <Aprender ativo={aba === 'desmonte'} />
        </div>
      )}

      {/* VISÃO 2: QUIZ DE HARDWARE (Preservado no DOM após aberto) */}
      {montados.quiz && (
        <div
          role="tabpanel"
          aria-labelledby="tab-aprendizado-quiz"
          className={aba === 'quiz' ? 'block' : 'hidden'}
        >
          <Quiz />
        </div>
      )}

      {/* VISÃO 3: MINI-GAME OPERAÇÃO GABINETE (Preservado no DOM após aberto) */}
      {montados.jogo && (
        <div
          role="tabpanel"
          aria-labelledby="tab-aprendizado-jogo"
          className={aba === 'jogo' ? 'block' : 'hidden'}
        >
          <Jogo />
        </div>
      )}

      {/* VISÃO 4: MINI-GAME ESTRADA DE DADOS / BARRAMENTOS (Preservado no DOM após aberto) */}
      {montados.estrada && (
        <div
          role="tabpanel"
          aria-labelledby="tab-aprendizado-estrada"
          className={aba === 'estrada' ? 'block' : 'hidden'}
        >
          <div className="gutter tela">
            <div className="mx-auto max-w-[1280px]">
              <EstradaDeDados />
            </div>
          </div>
        </div>
      )}

      {montados.circuitos && (<div role="tabpanel" aria-labelledby="tab-aprendizado-circuitos" className={aba === 'circuitos' ? 'block' : 'hidden'}><div className="gutter tela"><div className="mx-auto max-w-[1360px]"><CircuitGame ativo={aba === 'circuitos'} /></div></div></div>)}
      {/* VISÃO 5: BATALHA DE COMPUTADORES (Preservado no DOM após aberto) */}
      {montados.batalha && (
        <div
          role="tabpanel"
          aria-labelledby="tab-aprendizado-batalha"
          className={aba === 'batalha' ? 'block' : 'hidden'}
        >
          <div className="gutter tela">
            <div className="mx-auto max-w-[1240px]">
              <BatalhaComputadores />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// mini-game-circuit-integrated

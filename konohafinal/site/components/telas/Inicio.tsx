'use client';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { quantidadeEscolhida, useMontagem } from '@/lib/montagem';
import { usePreferencia } from '@/lib/preferencias';

interface CardCarrossel {
  href: string;
  categoria: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  cta: string;
  imagem: string;
  imagemAlt: string;
  acento: 'laranja' | 'verde';
}

const CAMINHOS: CardCarrossel[] = [
  {
    href: '#gamer',
    categoria: 'Visualizador 3D',
    etiqueta: '9 PCs Prontos · 3D',
    titulo: 'PC Gamer & Visualizador 3D',
    texto: 'Compare setups de 1080p a 4K, troque cores de LED e skins no gabinete 3D interativo.',
    cta: 'Explorar PCs Gamer',
    imagem: 'img/pecas/hero-pc-gamer.webp',
    imagemAlt: 'Computador Gamer Konoha com iluminação laranja em estúdio',
    acento: 'laranja',
  },
  {
    href: '#montar',
    categoria: 'Montador Inteligente',
    etiqueta: '191 Peças Reais',
    titulo: 'Monte seu PC',
    texto: 'Selecione cada peça com validação automática de compatibilidade e envie o orçamento em PDF.',
    cta: 'Abrir Montador',
    imagem: 'img/pecas/pc-studio-2.webp',
    imagemAlt: 'Computador intermediário montado sob medida com peças compatíveis',
    acento: 'laranja',
  },
  {
    href: '#aprendizado',
    categoria: 'Plataforma Educacional',
    etiqueta: '6 Módulos · Apostila',
    titulo: 'Central de Aprendizado',
    texto: 'Operação Gabinete 2D, Estrada de Dados, Batalha de PCs, Circuit, Loja K-Coins e Apostila T103.',
    cta: 'Acessar Central',
    imagem: 'gabinete-2d-bg.jpg',
    imagemAlt: 'Cenário interativo do mini-game Operação Gabinete 2D',
    acento: 'verde',
  },
  {
    href: '#trabalho',
    categoria: 'Estações Profissionais',
    etiqueta: '8 Estações · AutoCAD',
    titulo: 'PC Trabalho & Engenharia',
    texto: 'Máquinas dimensionadas para programação, edição, AutoCAD 2D/3D, Revit e fluxos BIM.',
    cta: 'Ver Estações',
    imagem: 'img/pecas/pc-studio-3.webp',
    imagemAlt: 'Estação de trabalho profissional para AutoCAD e engenharia',
    acento: 'laranja',
  },
  {
    href: '#quiz',
    categoria: 'Gamificação',
    etiqueta: '12 Fases · XP & Ranking',
    titulo: 'Quiz Ninja de Hardware',
    texto: 'Teste seus conhecimentos em Organização de Computadores, ganhe XP e suba no Ranking da Turma.',
    cta: 'Iniciar Quiz',
    imagem: 'img/pecas/pc-studio-1.webp',
    imagemAlt: 'Computador de estudo para desafios de Organização de Computadores',
    acento: 'verde',
  },
  {
    href: '#equipe',
    categoria: 'Institucional',
    etiqueta: 'UniLins · Eng. Software',
    titulo: 'Sobre o Projeto',
    texto: 'Conheça os integrantes, a orientação da Prof.ª Gil Fortunato e a arquitetura do Konoha Hardware.',
    cta: 'Conhecer Equipe',
    imagem: 'img/pecas/pc-studio-2.webp',
    imagemAlt: 'Projeto acadêmico Konoha Hardware desenvolvido na UniLins',
    acento: 'verde',
  },
];

function diferencaCircular(indice: number, ativo: number, total: number): number {
  let diff = indice - ativo;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function Inicio() {
  const { selecao } = useMontagem();
  const qtd = quantidadeEscolhida(selecao);
  const reduzirAnimacoes = usePreferencia('reduzirAnimacoes');

  const [ativo, setAtivo] = useState(0);
  const [larguraPalco, setLarguraPalco] = useState(1200);
  const palcoRef = useRef<HTMLDivElement>(null);
  const secaoRef = useRef<HTMLElement>(null);
  const arrasteInicioX = useRef<number | null>(null);
  const arrastouRef = useRef(false);

  const avancar = useCallback((delta: number) => {
    setAtivo((atual) => (atual + delta + CAMINHOS.length) % CAMINHOS.length);
  }, []);

  // Medição precisa da largura útil do palco para garantir 0% de corte lateral em qualquer tela
  useEffect(() => {
    const el = palcoRef.current;
    if (!el) return;
    const atualizar = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setLarguraPalco(Math.round(w));
    };
    atualizar();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', atualizar);
      return () => window.removeEventListener('resize', atualizar);
    }
    const ro = new ResizeObserver(atualizar);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Navegação por teclado (setas esquerda/direita) sem interferir em campos de texto
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT' || alvo.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        avancar(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        avancar(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [avancar]);

  // Geometria responsiva calculada matematicamente para nunca cortar as extremidades
  const geometria = useMemo(() => {
    const w = larguraPalco;

    // Mobile (< 640px): 1 card protagonista centralizado, sem cortes laterais
    if (w < 640) {
      const cardW = Math.max(268, Math.min(344, w - 16));
      return {
        modoMobile: true,
        cardW,
        cardH: 416,
        palcoH: 438,
        maxDiffVisivel: 0,
        offset1: 0,
        escalaLateral: 0.85,
        rotacaoLateral: 0,
      };
    }

    // Tablet e Desktop (>= 640px): 3 cards equilibrados (central protagonista + 2 laterais recuados)
    const margemSetas = w >= 1024 ? 64 : 52;
    const meiaLarguraUtil = w / 2 - margemSetas;

    const cardW =
      w >= 1320
        ? 430
        : w >= 1100
          ? 395
          : w >= 880
            ? 352
            : 316;

    const escalaLateral = w >= 1100 ? 0.84 : w >= 880 ? 0.82 : 0.78;
    const larguraLateralEfetiva = cardW * escalaLateral;

    // Garante matematicamente que offset1 + larguraLateralEfetiva / 2 <= meiaLarguraUtil
    const maxOffsetSeguro = Math.max(0, Math.floor(meiaLarguraUtil - larguraLateralEfetiva / 2 - 4));
    const offsetIdeal = Math.round(cardW * 0.94);
    const offset1 = Math.min(offsetIdeal, maxOffsetSeguro);

    return {
      modoMobile: false,
      cardW,
      cardH: w >= 1100 ? 452 : 428,
      palcoH: w >= 1100 ? 496 : 466,
      maxDiffVisivel: 1,
      offset1,
      escalaLateral,
      rotacaoLateral: w >= 1024 ? 9 : 6,
    };
  }, [larguraPalco]);

  const iniciarArraste = (clientX: number) => {
    arrasteInicioX.current = clientX;
    arrastouRef.current = false;
  };

  const finalizarArraste = (clientX: number) => {
    if (arrasteInicioX.current === null) return;
    const delta = clientX - arrasteInicioX.current;
    arrasteInicioX.current = null;
    if (Math.abs(delta) > 42) {
      arrastouRef.current = true;
      avancar(delta < 0 ? 1 : -1);
      window.setTimeout(() => {
        arrastouRef.current = false;
      }, 120);
    }
  };

  return (
    <div className="gutter tela overflow-x-clip">
      <div className="mx-auto w-full max-w-[1440px]">
        <section
          ref={secaoRef}
          className="pt-1 sm:pt-3"
          aria-labelledby="titulo-caminhos"
          aria-roledescription="carrossel"
        >
          {/* Cabeçalho limpo e focado */}
          <div className="mx-auto max-w-[780px] text-center">
            <span className="eyebrow">Konoha Hardware · Plataforma de Arquitetura e Montagem</span>
            <h1
              id="titulo-caminhos"
              className="display mt-2 text-[clamp(1.85rem,3.8vw,2.9rem)] font-[800] leading-[1.06] tracking-[-0.025em] text-[var(--fg)]"
            >
              Explore o <span className="text-gradient">Konoha Hardware</span>
            </h1>
            <p className="mx-auto mt-2.5 max-w-[58ch] text-[0.95rem] leading-relaxed text-[var(--fg2)]">
              Compare PCs prontos em 3D, monte sua configuração com compatibilidade real e aprenda Organização de Computadores na prática.
            </p>
          </div>

          {/* Palco do Carrossel — largura total responsiva, zero corte lateral */}
          <div
            ref={palcoRef}
            className="relative mt-6 flex w-full select-none items-center justify-center sm:mt-8"
            style={{
              height: `${geometria.palcoH}px`,
              perspective: '1200px',
              perspectiveOrigin: '50% 50%',
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              iniciarArraste(e.clientX);
            }}
            onPointerUp={(e) => finalizarArraste(e.clientX)}
            onPointerCancel={() => {
              arrasteInicioX.current = null;
            }}
          >
            {/* Setas laterais em desktop/tablet */}
            {!geometria.modoMobile && (
              <>
                <button
                  type="button"
                  onClick={() => avancar(-1)}
                  aria-label="Card anterior"
                  className="absolute left-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[rgba(17,17,17,0.16)] bg-white/95 text-[#111] shadow-[0_8px_24px_rgba(17,17,17,0.12)] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-[#ff6a13] hover:text-[#9a2f05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6a13] active:scale-95"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => avancar(1)}
                  aria-label="Próximo card"
                  className="absolute right-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[rgba(17,17,17,0.16)] bg-white/95 text-[#111] shadow-[0_8px_24px_rgba(17,17,17,0.12)] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-[#ff6a13] hover:text-[#9a2f05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6a13] active:scale-95"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </>
            )}

            {/* Renderização dos cards */}
            {CAMINHOS.map((card, idx) => {
              const diff = diferencaCircular(idx, ativo, CAMINHOS.length);
              const absDiff = Math.abs(diff);
              const visivel = absDiff <= geometria.maxDiffVisivel;
              const ehCentro = diff === 0;

              const translateX = ehCentro
                ? 0
                : visivel
                  ? diff > 0
                    ? geometria.offset1
                    : -geometria.offset1
                  : diff > 0
                    ? geometria.offset1 * 1.12
                    : -geometria.offset1 * 1.12;

              const scale = ehCentro ? 1 : visivel ? geometria.escalaLateral : 0.72;
              const rotateY = ehCentro ? 0 : visivel ? (diff > 0 ? -geometria.rotacaoLateral : geometria.rotacaoLateral) : 0;
              const translateY = ehCentro ? 0 : 10;
              const opacity = !visivel ? 0 : ehCentro ? 1 : 0.82;
              const zIndex = ehCentro ? 30 : visivel ? 20 : 5;

              const corPonto = card.acento === 'verde' ? 'bg-emerald-400' : 'bg-[#ff6a13]';

              return (
                <motion.div
                  key={card.href}
                  initial={false}
                  animate={{
                    x: translateX,
                    y: translateY,
                    scale,
                    rotateY,
                    opacity,
                  }}
                  transition={
                    reduzirAnimacoes
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 250, damping: 29, mass: 0.9 }
                  }
                  style={{
                    zIndex,
                    width: `${geometria.cardW}px`,
                    height: `${geometria.cardH}px`,
                    transformStyle: 'preserve-3d',
                  }}
                  className={`absolute ${!visivel ? 'pointer-events-none' : ''}`}
                >
                  <a
                    href={card.href}
                    draggable={false}
                    onClick={(e) => {
                      if (arrastouRef.current) {
                        e.preventDefault();
                        return;
                      }
                      if (!ehCentro) {
                        e.preventDefault();
                        setAtivo(idx);
                      }
                    }}
                    tabIndex={visivel ? 0 : -1}
                    aria-current={ehCentro ? 'true' : undefined}
                    className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-[#12151c] text-white transition-all duration-300 ${
                      ehCentro
                        ? 'border-2 border-[#ff6a13]/85 shadow-[0_28px_60px_-18px_rgba(17,17,17,0.52),0_0_0_1px_rgba(255,106,19,0.22)] hover:-translate-y-1.5 hover:shadow-[0_34px_68px_-16px_rgba(17,17,17,0.58),0_0_24px_rgba(255,106,19,0.18)]'
                        : 'border border-white/15 shadow-[0_18px_36px_-14px_rgba(17,17,17,0.35)] hover:opacity-100 hover:border-white/35'
                    }`}
                  >
                    {/* Área visual de alta definição com enquadramento inteligente */}
                    <div className="relative h-[54%] w-full shrink-0 overflow-hidden bg-[#0b0e14]">
                      <img
                        src={card.imagem}
                        alt={card.imagemAlt}
                        draggable={false}
                        className={`h-full w-full object-cover object-center transition-transform duration-500 ease-out ${
                          ehCentro
                            ? 'brightness-[1.03] contrast-[1.03] group-hover:scale-[1.05]'
                            : 'brightness-[0.84] saturate-[0.88] group-hover:brightness-95'
                        }`}
                      />
                      {/* Gradiente discreto integrando imagem ao corpo escuro do card */}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12151c] via-[#12151c]/20 to-black/35"
                        aria-hidden
                      />

                      {/* Barra superior: categoria + contador */}
                      <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
                        <span className="mono inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#11141b]/80 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-md">
                          <span className={`h-1.5 w-1.5 rounded-full ${corPonto}`} aria-hidden />
                          {card.etiqueta}
                        </span>
                        <span className="mono rounded-full border border-white/15 bg-[#11141b]/75 px-2.5 py-1 text-[0.66rem] font-bold text-white/80 backdrop-blur-md">
                          0{idx + 1}/0{CAMINHOS.length}
                        </span>
                      </div>
                    </div>

                    {/* Corpo editorial do card */}
                    <div className="relative flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <span
                          className={`mono block text-[0.68rem] font-bold uppercase tracking-[0.14em] ${
                            card.acento === 'verde' ? 'text-emerald-400' : 'text-[#ff8a3d]'
                          }`}
                        >
                          {card.categoria}
                        </span>
                        <h2 className="display mt-1.5 text-[1.22rem] font-[800] leading-tight tracking-[-0.015em] text-white sm:text-[1.32rem]">
                          {card.titulo}
                        </h2>
                        <p className="mt-2 line-clamp-2 text-[0.86rem] leading-relaxed text-slate-300">
                          {card.texto}
                        </p>
                      </div>

                      {/* Ação integrada */}
                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.8rem] font-extrabold transition-all duration-200 ${
                            ehCentro
                              ? 'bg-[#ff6a13] text-[#111] shadow-[0_6px_18px_rgba(255,106,19,0.32)] group-hover:bg-[#ff7f33]'
                              : 'border border-white/20 bg-white/10 text-white group-hover:bg-white/20'
                          }`}
                        >
                          <span>{ehCentro ? card.cta : 'Visualizar card'}</span>
                          <span
                            aria-hidden
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                          >
                            →
                          </span>
                        </span>
                        {ehCentro && (
                          <span className="mono hidden text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                            Em destaque
                          </span>
                        )}
                      </div>
                    </div>
                  </a>
                </motion.div>
              );
            })}
          </div>

          {/* Controles inferiores: setas (no mobile) + indicadores animados */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {geometria.modoMobile && (
              <button
                type="button"
                onClick={() => avancar(-1)}
                aria-label="Card anterior"
                className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(17,17,17,0.16)] bg-white text-[#111] shadow-xs transition-colors hover:border-[#ff6a13] hover:text-[#9a2f05]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            )}

            <div
              className="flex items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white/90 px-3.5 py-2 shadow-xs"
              role="tablist"
              aria-label="Navegar entre os cards do carrossel"
            >
              {CAMINHOS.map((c, idx) => {
                const isAtivo = idx === ativo;
                return (
                  <button
                    key={c.href}
                    type="button"
                    role="tab"
                    aria-selected={isAtivo}
                    aria-label={`Destacar ${c.titulo}`}
                    onClick={() => setAtivo(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      isAtivo
                        ? 'w-9 bg-[#ff6a13] shadow-[0_0_10px_rgba(255,106,19,0.45)]'
                        : 'w-2.5 bg-[rgba(17,17,17,0.2)] hover:bg-[rgba(17,17,17,0.42)]'
                    }`}
                  />
                );
              })}
            </div>

            {geometria.modoMobile && (
              <button
                type="button"
                onClick={() => avancar(1)}
                aria-label="Próximo card"
                className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(17,17,17,0.16)] bg-white text-[#111] shadow-xs transition-colors hover:border-[#ff6a13] hover:text-[#9a2f05]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            )}
          </div>

          <p className="mt-2.5 text-center text-[0.76rem] text-[var(--muted)]">
            Use as setas, arraste ou navegue com as teclas <kbd className="mono rounded border border-[var(--line)] bg-white px-1.5 py-0.5 text-[0.7rem] text-[var(--fg)]">←</kbd>{' '}
            <kbd className="mono rounded border border-[var(--line)] bg-white px-1.5 py-0.5 text-[0.7rem] text-[var(--fg)]">→</kbd> do teclado.
          </p>

          {/* Ações rápidas preservadas */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href="#montar" className="btn btn-primario">
              {qtd > 0 ? `Continuar minha montagem (${qtd}/8)` : 'Montar meu PC'} <span aria-hidden>→</span>
            </a>
            <a href="#duvidas" className="btn btn-secundario">
              Dúvidas e Glossário
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

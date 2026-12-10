'use client';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { quantidadeEscolhida, useMontagem } from '@/lib/montagem';
import { usePreferencia } from '@/lib/preferencias';

interface CardCarrossel {
  href: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  imagem: string;
  imagemAlt: string;
  /** Paleta orgânica inspirada nos cenários naturais da Vila da Folha (sem visual futurista) */
  ceu: string;
  montanhaFundo: string;
  montanhaFrente: string;
  nuvemCor: string;
  folhaCor: string;
  seloBg: string;
  seloCor: string;
  tipoCena: 'floresta' | 'por-do-sol' | 'montanhas' | 'bambu' | 'nuvens-douradas' | 'vila';
}

const CAMINHOS: CardCarrossel[] = [
  {
    href: '#gamer',
    etiqueta: '9 PCs Prontos · 3D',
    titulo: 'PC Gamer & 3D',
    texto: 'Setups de 1080p a 4K com gabinete 3D interativo e troca de LEDs.',
    imagem: 'img/pecas/hero-pc-gamer.webp',
    imagemAlt: 'Computador Gamer Konoha com iluminação laranja',
    ceu: 'linear-gradient(180deg, #ffecd2 0%, #fcb69f 48%, #d96b38 100%)',
    montanhaFundo: '#9e472a',
    montanhaFrente: '#3a4f39',
    nuvemCor: 'rgba(255, 250, 242, 0.85)',
    folhaCor: '#ff7a29',
    seloBg: 'rgba(255, 248, 240, 0.94)',
    seloCor: '#9a2f05',
    tipoCena: 'por-do-sol',
  },
  {
    href: '#montar',
    etiqueta: '191 Peças Reais',
    titulo: 'Monte seu PC',
    texto: 'Escolha peça por peça com compatibilidade automática e PDF de orçamento.',
    imagem: 'img/pecas/pc-studio-2.webp',
    imagemAlt: 'PC intermediário montado sob medida',
    ceu: 'linear-gradient(180deg, #dceefb 0%, #b8dfc8 55%, #6b9e78 100%)',
    montanhaFundo: '#4e7c5b',
    montanhaFrente: '#2c4c36',
    nuvemCor: 'rgba(255, 255, 255, 0.88)',
    folhaCor: '#e86a17',
    seloBg: 'rgba(255, 252, 247, 0.94)',
    seloCor: '#23472d',
    tipoCena: 'floresta',
  },
  {
    href: '#aprendizado',
    etiqueta: 'Mini-games & Apostila',
    titulo: 'Central de Aprendizado',
    texto: 'Operação Gabinete 2D, Estrada de Dados, Batalha de PCs, Circuit e Apostila T103.',
    imagem: 'gabinete-2d-bg.jpg',
    imagemAlt: 'Cenário do Mini-game Operação Gabinete 2D',
    ceu: 'linear-gradient(180deg, #f6e7cb 0%, #e7c288 55%, #b87a44 100%)',
    montanhaFundo: '#7d5233',
    montanhaFrente: '#3f5a3a',
    nuvemCor: 'rgba(255, 250, 238, 0.85)',
    folhaCor: '#d9480f',
    seloBg: 'rgba(255, 249, 240, 0.94)',
    seloCor: '#7c2d12',
    tipoCena: 'vila',
  },
  {
    href: '#trabalho',
    etiqueta: '8 Estações · AutoCAD',
    titulo: 'PC Trabalho & AutoCAD',
    texto: 'Estações para programação, criação de conteúdo, AutoCAD 2D/3D e BIM.',
    imagem: 'img/pecas/pc-studio-3.webp',
    imagemAlt: 'Estação de trabalho profissional para AutoCAD e engenharia',
    ceu: 'linear-gradient(180deg, #e2ece9 0%, #c5ded3 52%, #7ea18e 100%)',
    montanhaFundo: '#4b6e5e',
    montanhaFrente: '#283f35',
    nuvemCor: 'rgba(255, 255, 255, 0.86)',
    folhaCor: '#c2591a',
    seloBg: 'rgba(255, 252, 248, 0.94)',
    seloCor: '#1e3a2f',
    tipoCena: 'bambu',
  },
  {
    href: '#quiz',
    etiqueta: '12 Fases · XP & Patentes',
    titulo: 'Quiz Ninja',
    texto: 'Desafios de Organização de Computadores com patentes de Estudante a Hokage.',
    imagem: 'img/pecas/pc-studio-1.webp',
    imagemAlt: 'Computador de entrada usado nos desafios do Quiz Ninja',
    ceu: 'linear-gradient(180deg, #fde6c4 0%, #f5b971 52%, #c96a34 100%)',
    montanhaFundo: '#8c4322',
    montanhaFrente: '#4a3525',
    nuvemCor: 'rgba(255, 248, 236, 0.86)',
    folhaCor: '#f97316',
    seloBg: 'rgba(255, 248, 238, 0.94)',
    seloCor: '#8a3208',
    tipoCena: 'nuvens-douradas',
  },
  {
    href: '#equipe',
    etiqueta: 'UniLins · Eng. Software',
    titulo: 'Sobre o Projeto',
    texto: 'Conheça os integrantes, a orientação da Prof.ª Gil Fortunato e a arquitetura.',
    imagem: 'img/pecas/pc-studio-2.webp',
    imagemAlt: 'Projeto acadêmico Konoha Hardware da UniLins',
    ceu: 'linear-gradient(180deg, #e9efe6 0%, #c8d8be 55%, #7c9a6d 100%)',
    montanhaFundo: '#4f6b46',
    montanhaFrente: '#2f4529',
    nuvemCor: 'rgba(255, 253, 248, 0.88)',
    folhaCor: '#d95d1e',
    seloBg: 'rgba(255, 252, 246, 0.94)',
    seloCor: '#284023',
    tipoCena: 'montanhas',
  },
];

/** Cenário natural estilizado inspirado na Vila da Folha (nuvens, montanhas, pinheiros/bambu e folhas ao vento) */
function CenarioNarutoNatureza({ card }: { card: CardCarrossel }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ background: card.ceu }} aria-hidden>
      {/* Sol suave ao fundo */}
      <div
        className="absolute right-7 top-6 h-16 w-16 rounded-full opacity-70 blur-[1px] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-110"
        style={{
          background:
            card.tipoCena === 'por-do-sol' || card.tipoCena === 'nuvens-douradas'
              ? 'radial-gradient(circle, #fff7e6 0%, #ffd28a 65%, transparent 100%)'
              : 'radial-gradient(circle, #ffffff 0%, #fff4db 65%, transparent 100%)',
        }}
      />

      {/* Nuvenzinhas estilizadas com leve paralaxe no hover */}
      <svg
        viewBox="0 0 320 120"
        className="absolute left-0 top-3 w-full transition-transform duration-700 ease-out group-hover:translate-x-2.5"
        fill="none"
      >
        <g fill={card.nuvemCor}>
          <path d="M26 42c0-8 7-14 16-14 4-9 14-14 25-12 10 1 18 8 20 17 8 1 14 6 14 13 0 8-7 13-16 13H41c-9 0-15-6-15-17Z" />
          <path d="M188 30c0-6 5-11 12-11 3-7 11-11 20-9 8 1 14 6 15 13 6 1 11 5 11 10 0 6-5 10-12 10h-34c-7 0-12-5-12-13Z" />
          <path d="M108 66c0-5 4-9 10-9 3-5 9-8 16-7 6 1 11 5 12 10 5 1 9 4 9 8 0 5-4 8-10 8h-27c-6 0-10-4-10-10Z" opacity="0.72" />
        </g>
      </svg>

      {/* Folhas de Konoha flutuando ao vento */}
      <svg
        viewBox="0 0 320 260"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:translate-x-1.5"
        fill="none"
      >
        <g fill={card.folhaCor} opacity="0.75">
          <path d="M44 96c8-6 18-4 20 2-7 7-15 8-20-2Z" transform="rotate(-18 44 96)" />
          <path d="M256 74c7-5 16-3 18 2-6 6-13 7-18-2Z" transform="rotate(24 256 74)" />
          <path d="M272 152c6-5 14-3 16 2-5 5-12 6-16-2Z" transform="rotate(-32 272 152)" />
          <path d="M36 178c6-4 13-2 15 2-5 5-11 5-15-2Z" transform="rotate(14 36 178)" />
        </g>
      </svg>

      {/* Silhueta orgânica de montanhas / floresta / telhados tradicionais da Vila da Folha */}
      <svg viewBox="0 0 320 190" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[56%] w-full">
        {/* Camada distante de montanhas */}
        <path
          d="M0 95 Q55 48 112 76 T235 64 Q282 48 320 82 L320 190 L0 190 Z"
          fill={card.montanhaFundo}
          opacity="0.58"
        />
        {/* Detalhe sutil de árvores / bambus / telhados */}
        {card.tipoCena === 'bambu' ? (
          <g stroke={card.montanhaFrente} strokeWidth="4" opacity="0.38">
            <line x1="28" y1="35" x2="24" y2="190" />
            <line x1="42" y1="52" x2="40" y2="190" />
            <line x1="282" y1="30" x2="286" y2="190" />
            <line x1="296" y1="48" x2="300" y2="190" />
          </g>
        ) : card.tipoCena === 'vila' ? (
          <g fill={card.montanhaFrente} opacity="0.45">
            <path d="M18 112 L42 96 L66 112 Z" />
            <rect x="26" y="112" width="32" height="24" />
            <path d="M248 108 L276 90 L304 108 Z" />
            <rect x="256" y="108" width="40" height="28" />
          </g>
        ) : null}
        {/* Camada frontal da mata da Folha */}
        <path
          d="M0 124 Q45 96 95 118 T215 112 Q272 95 320 120 L320 190 L0 190 Z"
          fill={card.montanhaFrente}
          opacity="0.88"
        />
        {/* Gradiente suave de leitura na base */}
        <defs>
          <linearGradient id={`fade-${card.href.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14110f" stopOpacity="0" />
            <stop offset="55%" stopColor="#14110f" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#14110f" stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <rect x="0" y="75" width="320" height="115" fill={`url(#fade-${card.href.slice(1)})`} />
      </svg>
    </div>
  );
}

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
  const [pausado, setPausado] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const avancar = useCallback((delta: number) => {
    setAtivo((atual) => (atual + delta + CAMINHOS.length) % CAMINHOS.length);
  }, []);

  // Rotação automática suave (pausa no hover/foco ou com "Reduzir animações")
  useEffect(() => {
    if (pausado || reduzirAnimacoes) return;
    const id = window.setInterval(() => {
      setAtivo((atual) => (atual + 1) % CAMINHOS.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [pausado, reduzirAnimacoes]);

  return (
    <div className="gutter tela">
      <div className="mx-auto max-w-[1180px]">
        <section className="grid items-center gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]" aria-labelledby="titulo-inicio">
          <div>
            <h1 id="titulo-inicio" className="display text-[clamp(2rem,5vw,3.4rem)] font-[800] leading-[1.02]">
              Monte seu PC <span className="text-gradient">sem medo de errar.</span>
            </h1>
            <p className="mt-4 max-w-[52ch] text-[1.05rem] leading-relaxed text-[var(--fg2)]">
              Entenda o que cada peça faz, escolha só peças que funcionam juntas e veja o preço e o desempenho antes de comprar.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#montar" className="btn btn-primario">
                {qtd > 0 ? `Continuar minha montagem (${qtd}/8)` : 'Montar meu PC'} <span aria-hidden>→</span>
              </a>
              <a href="#aprendizado" className="btn btn-secundario">
                Ir para Central de Aprendizado
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[22px] border border-[var(--line)] bg-[#0d0f12]">
            <img src="img/pecas/hero-pc-gamer.webp" alt="Gabinete gamer aberto, com fans iluminadas em laranja" className="aspect-square h-full w-full object-cover" />
          </div>
        </section>

        {/* CARROSSEL 3D ESTILO COVERFLOW COM CENÁRIOS NATURAIS DE NARUTO E LEVITAÇÃO DO PC */}
        <section
          className="mt-14"
          aria-labelledby="titulo-caminhos"
          aria-roledescription="carrossel"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
          onFocusCapture={() => setPausado(true)}
          onBlurCapture={() => setPausado(false)}
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Vila da Folha · Explore a Plataforma</span>
              <h2 id="titulo-caminhos" className="mt-1 text-[1.3rem] font-extrabold text-[var(--fg)]">
                Por onde você quer começar?
              </h2>
            </div>
            <p className="text-[0.84rem] text-[var(--muted)]">
              Passe o mouse sobre o card central ou navegue pelas setas para explorar cada aba.
            </p>
          </div>

          <div
            className="relative mt-6 flex h-[430px] items-center justify-center overflow-hidden sm:h-[460px]"
            style={{ perspective: '1200px' }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const fim = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = fim - touchStartX.current;
              if (Math.abs(delta) > 40) avancar(delta < 0 ? 1 : -1);
              touchStartX.current = null;
            }}
          >
            {/* Setas circulares nas laterais (estilo Coverflow) */}
            <button
              type="button"
              onClick={() => avancar(-1)}
              aria-label="Card anterior"
              className="absolute left-2 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-[#111] bg-white/95 text-lg font-bold text-[#111] shadow-[3px_3px_0_var(--violet)] transition-transform hover:scale-105 active:scale-95 sm:left-4"
            >
              <span aria-hidden>‹</span>
            </button>

            <button
              type="button"
              onClick={() => avancar(1)}
              aria-label="Próximo card"
              className="absolute right-2 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-[#111] bg-white/95 text-lg font-bold text-[#111] shadow-[3px_3px_0_var(--violet)] transition-transform hover:scale-105 active:scale-95 sm:right-4"
            >
              <span aria-hidden>›</span>
            </button>

            {/* Cards em leque 3D */}
            {CAMINHOS.map((card, idx) => {
              const diff = diferencaCircular(idx, ativo, CAMINHOS.length);
              const absDiff = Math.abs(diff);
              const visivel = absDiff <= 2;
              const ehCentro = diff === 0;

              const translateX = diff === 0 ? 0 : diff === 1 ? 215 : diff === -1 ? -215 : diff > 1 ? 375 : -375;
              const scale = ehCentro ? 1 : absDiff === 1 ? 0.85 : 0.72;
              const rotateY = ehCentro ? 0 : diff > 0 ? -16 : 16;
              const opacity = !visivel ? 0 : ehCentro ? 1 : absDiff === 1 ? 0.92 : 0.68;
              const zIndex = ehCentro ? 30 : absDiff === 1 ? 20 : 10;

              return (
                <motion.div
                  key={card.href}
                  initial={false}
                  animate={{
                    x: translateX,
                    scale,
                    rotateY,
                    opacity,
                  }}
                  transition={
                    reduzirAnimacoes
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }
                  }
                  style={{ zIndex, transformStyle: 'preserve-3d' }}
                  className={`absolute w-[268px] sm:w-[295px] ${!visivel ? 'pointer-events-none' : ''}`}
                >
                  <a
                    href={card.href}
                    onClick={(e) => {
                      if (!ehCentro) {
                        e.preventDefault();
                        setAtivo(idx);
                      }
                    }}
                    tabIndex={visivel ? 0 : -1}
                    aria-current={ehCentro ? 'true' : undefined}
                    className={`group relative block h-[395px] overflow-hidden rounded-[26px] border-2 transition-shadow duration-300 sm:h-[420px] ${
                      ehCentro
                        ? 'border-[#111] shadow-[0_24px_48px_-18px_rgba(17,17,17,0.45),6px_6px_0_var(--violet)]'
                        : 'border-[rgba(17,17,17,0.35)] shadow-lg'
                    }`}
                  >
                    {/* Fundo orgânico de natureza estilo Naruto (Vila da Folha) */}
                    <CenarioNarutoNatureza card={card} />

                    {/* Conteúdo sobre o cenário */}
                    <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
                      {/* Selo superior */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="mono inline-flex items-center gap-1.5 rounded-full border border-[rgba(17,17,17,0.14)] px-3 py-1 text-[0.68rem] font-extrabold uppercase tracking-wider shadow-xs"
                          style={{ background: card.seloBg, color: card.seloCor }}
                        >
                          <span aria-hidden>🍃</span>
                          {card.etiqueta}
                        </span>
                      </div>

                      {/* PC / Cenário do game que LEVITA suavemente ao passar o mouse */}
                      <div className="relative my-auto flex flex-col items-center justify-center py-2">
                        <div className="relative w-[178px] transition-all duration-500 ease-out group-hover:-translate-y-4 group-hover:scale-[1.06] sm:w-[196px]">
                          <img
                            src={card.imagem}
                            alt={card.imagemAlt}
                            className="aspect-square w-full rounded-[20px] border-2 border-white/85 object-cover shadow-[0_14px_26px_rgba(0,0,0,0.38)] transition-shadow duration-500 group-hover:shadow-[0_26px_38px_rgba(0,0,0,0.48)]"
                          />
                        </div>
                        {/* Sombra no chão que suaviza e encolhe quando o PC levita */}
                        <div
                          className="mt-2.5 h-3 w-32 rounded-full bg-black/45 blur-[5px] transition-all duration-500 ease-out group-hover:w-24 group-hover:bg-black/30 group-hover:blur-[8px]"
                          aria-hidden
                        />
                      </div>

                      {/* Título, descrição e chamada na base escura legível */}
                      <div className="text-white">
                        <h3 className="display text-[1.12rem] font-[800] leading-tight text-white drop-shadow-xs">
                          {card.titulo}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-snug text-amber-50/90">
                          {card.texto}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6a13] px-3.5 py-1.5 text-[0.76rem] font-extrabold text-[#111] shadow-xs transition-transform duration-300 group-hover:translate-x-1">
                            <span>{ehCentro ? 'Explorar aba' : 'Ver em destaque'}</span>
                            <span aria-hidden>→</span>
                          </span>
                          <span className="mono text-[0.68rem] font-bold text-amber-100/80">
                            {idx + 1}/{CAMINHOS.length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </a>
                </motion.div>
              );
            })}
          </div>

          {/* Indicadores clicáveis */}
          <div className="mt-3 flex items-center justify-center gap-2" role="tablist" aria-label="Navegar entre os cards do carrossel">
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
                  className={`h-2.5 rounded-full transition-all ${
                    isAtivo ? 'w-8 bg-[var(--violet)]' : 'w-2.5 bg-[rgba(17,17,17,0.22)] hover:bg-[var(--fg2)]'
                  }`}
                />
              );
            })}
          </div>

          <p className="mt-6 text-[0.92rem] text-[var(--fg2)]">
            Não conhece algum termo? Use a busca no topo ou abra as{' '}
            <a href="#duvidas" className="link-texto">
              dúvidas e o glossário
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

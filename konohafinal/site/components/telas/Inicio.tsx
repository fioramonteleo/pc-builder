'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { quantidadeEscolhida, useMontagem } from '@/lib/montagem';
import { usePreferencia } from '@/lib/preferencias';

const CAMINHOS = [
  {
    href: '#aprendizado',
    etiqueta: 'Educação & Prática',
    titulo: 'Central de Aprendizado',
    texto: 'Desmonte um PC em 3D, baixe a Apostila T103, teste seu conhecimento no Quiz e jogue os mini-games.',
    icone: (
      <>
        <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z" />
        <path d="M4 7.4 12 12l8-4.6M12 12v9.2" />
      </>
    ),
  },
  {
    href: '#montar',
    etiqueta: 'Simulador 8 Etapas',
    titulo: 'Monte seu PC',
    texto: 'Escolha peça por peça. Só aparecem as que encaixam, com preço, PDF de orçamento e desempenho no final.',
    icone: (
      <>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <rect x="9" y="9" width="6" height="6" rx="1" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </>
    ),
  },
  {
    href: '#gamer',
    etiqueta: '9 Configurações',
    titulo: 'PC Gamer & 3D',
    texto: 'Configurações para eSports e jogos AAA em 1080p, 1440p e 4K com visualizador 3D do setup.',
    icone: (
      <>
        <rect x="2" y="6" width="20" height="12" rx="3" />
        <path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" />
      </>
    ),
  },
  {
    href: '#trabalho',
    etiqueta: '8 Configurações',
    titulo: 'PC Trabalho & AutoCAD',
    texto: 'Produtividade corporativa, programação, criação de conteúdo e estações para AutoCAD 2D/3D e BIM.',
    icone: (
      <>
        <rect x="2.5" y="3.5" width="19" height="13" rx="2" />
        <path d="M8 21h8M12 16.5V21" />
        <path d="m8.5 10 2.4 2.4L15.8 7.6" />
      </>
    ),
  },
  {
    href: '#quiz',
    etiqueta: '12 Fases · XP',
    titulo: 'Testar o que sei',
    texto: '12 temas de Organização de Computadores, com perguntas interativas, patentes e explicação detalhada.',
    icone: (
      <>
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.9-2.6 2.3-2.6 4" />
        <path d="M12 17.6v.1" />
      </>
    ),
  },
  {
    href: '#equipe',
    etiqueta: 'UniLins · Eng. Software',
    titulo: 'Sobre o Projeto',
    texto: 'Conheça os integrantes, a orientação acadêmica e toda a arquitetura do Konoha Hardware.',
    icone: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
];

export default function Inicio() {
  const { selecao } = useMontagem();
  const qtd = quantidadeEscolhida(selecao);
  const reduzirAnimacoes = usePreferencia('reduzirAnimacoes');

  const trilhoRef = useRef<HTMLUListElement>(null);
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  const irParaSlide = useCallback(
    (indice: number) => {
      const trilho = trilhoRef.current;
      if (!trilho) return;
      const total = CAMINHOS.length;
      const alvo = ((indice % total) + total) % total;
      const item = trilho.children[alvo] as HTMLElement | undefined;
      if (!item) return;
      trilho.scrollTo({
        left: item.offsetLeft - trilho.offsetLeft,
        behavior: reduzirAnimacoes ? 'auto' : 'smooth',
      });
      setIndiceAtivo(alvo);
    },
    [reduzirAnimacoes],
  );

  // Sincroniza o indicador ativo quando o usuário arrasta/rola o carrossel manualmente
  const aoRolar = useCallback(() => {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    const itens = Array.from(trilho.children) as HTMLElement[];
    if (!itens.length) return;
    const pos = trilho.scrollLeft + trilho.offsetLeft;
    let melhorIdx = 0;
    let menorDist = Infinity;
    itens.forEach((el, i) => {
      const dist = Math.abs(el.offsetLeft - pos);
      if (dist < menorDist) {
        menorDist = dist;
        melhorIdx = i;
      }
    });
    setIndiceAtivo(melhorIdx);
  }, []);

  // Avanço automático suave a cada 5s (pausa ao passar o mouse, focar ou reduzir animações)
  useEffect(() => {
    if (pausado || reduzirAnimacoes) return;
    const timer = window.setInterval(() => {
      setIndiceAtivo((atual) => {
        const prox = (atual + 1) % CAMINHOS.length;
        const trilho = trilhoRef.current;
        const item = trilho?.children[prox] as HTMLElement | undefined;
        if (trilho && item) {
          trilho.scrollTo({
            left: item.offsetLeft - trilho.offsetLeft,
            behavior: 'smooth',
          });
        }
        return prox;
      });
    }, 5000);
    return () => window.clearInterval(timer);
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

        <section
          className="mt-14"
          aria-labelledby="titulo-caminhos"
          aria-roledescription="carrossel"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
          onFocusCapture={() => setPausado(true)}
          onBlurCapture={() => setPausado(false)}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="titulo-caminhos" className="text-[1.15rem] font-bold">
                Por onde você quer começar?
              </h2>
              <p className="mt-0.5 text-[0.84rem] text-[var(--muted)]">
                Explore as abas do Konoha Hardware pelas setas ou deslizando os cards.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => irParaSlide(indiceAtivo - 1)}
                aria-label="Aba anterior"
                className="btn btn-secundario btn-pequeno grid h-9 w-9 place-items-center !p-0"
              >
                <span aria-hidden>←</span>
              </button>
              <span className="mono tnum min-w-[3.4rem] text-center text-[0.76rem] font-bold text-[var(--muted)]">
                {indiceAtivo + 1} / {CAMINHOS.length}
              </span>
              <button
                type="button"
                onClick={() => irParaSlide(indiceAtivo + 1)}
                aria-label="Próxima aba"
                className="btn btn-secundario btn-pequeno grid h-9 w-9 place-items-center !p-0"
              >
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>

          <ul
            ref={trilhoRef}
            onScroll={aoRolar}
            className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CAMINHOS.map((c, idx) => (
              <li
                key={c.href}
                className="w-[84%] shrink-0 snap-start sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
              >
                <a
                  href={c.href}
                  className={`cartao neon-hover group flex h-full flex-col p-5 transition-colors ${
                    idx === indiceAtivo ? 'border-[rgba(255,106,19,0.55)]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.1)] text-[var(--lilac)]">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        {c.icone}
                      </svg>
                    </span>
                    <span className="mono rounded-full border border-[var(--line)] bg-[var(--ink)] px-2.5 py-0.5 text-[0.66rem] font-bold uppercase tracking-wider text-[var(--muted)]">
                      {c.etiqueta}
                    </span>
                  </div>
                  <span className="mt-4 text-[1.02rem] font-bold text-[var(--fg)]">{c.titulo}</span>
                  <span className="mt-1.5 text-[0.88rem] leading-relaxed text-[var(--fg2)]">{c.texto}</span>
                  <span className="mt-auto pt-4 text-[0.82rem] font-semibold text-[var(--lilac)]" aria-hidden>
                    Abrir →
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* Indicadores (dots) clicáveis */}
          <div className="mt-2 flex items-center justify-center gap-2" role="tablist" aria-label="Navegar entre os cards">
            {CAMINHOS.map((c, idx) => {
              const ativo = idx === indiceAtivo;
              return (
                <button
                  key={c.href}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  aria-label={`Ir para ${c.titulo}`}
                  onClick={() => irParaSlide(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    ativo ? 'w-7 bg-[var(--violet)]' : 'w-2.5 bg-[rgba(17,17,17,0.22)] hover:bg-[var(--fg2)]'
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

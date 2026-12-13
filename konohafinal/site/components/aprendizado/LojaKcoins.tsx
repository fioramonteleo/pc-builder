'use client';

import { useState } from 'react';
import { abrirModalLogin, useUsuario } from '@/lib/auth';
import { avisarProgresso } from '@/lib/avisos';
import {
  CATALOGO_LOJA_KCOINS,
  type CategoriaLojaKcoins,
  type ItemLojaKcoins,
} from '@/lib/konoha/lojaKcoins';
import { comprarItemLoja, equiparItemLoja, useProgressoQuiz } from '@/lib/konoha/quizProgresso';

const FILTROS: { id: 'todos' | CategoriaLojaKcoins; rotulo: string }[] = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'chassi3d', rotulo: 'Chassi 3D' },
  { id: 'cabos3d', rotulo: 'Cabos Sleeved' },
  { id: 'led3d', rotulo: 'Padrões RGB' },
  { id: 'mesa2d', rotulo: 'Mesa 2D' },
];

export default function LojaKcoins() {
  const usuario = useUsuario();
  const progresso = useProgressoQuiz(usuario?.email);
  const [filtro, setFiltro] = useState<'todos' | CategoriaLojaKcoins>('todos');
  const [feedback, setFeedback] = useState<string | null>(null);

  const saldo = progresso.kcoins || 0;
  const possuidos = new Set(progresso.itensLoja || []);
  const equipados = progresso.equipadosLoja || {
    chassi3d: 'chassi-padrao',
    cabos3d: 'cabos-padrao',
    led3d: 'led-padrao',
    mesa2d: [],
  };

  const itensVisiveis =
    filtro === 'todos'
      ? CATALOGO_LOJA_KCOINS
      : CATALOGO_LOJA_KCOINS.filter((item) => item.categoria === filtro);

  const estaEquipado = (item: ItemLojaKcoins): boolean => {
    if (item.categoria === 'mesa2d') {
      return (equipados.mesa2d || []).includes(item.id);
    }
    return equipados[item.categoria] === item.id;
  };

  const aoInteragir = (item: ItemLojaKcoins) => {
    const jaTem = Boolean(item.padrao) || possuidos.has(item.id);
    if (jaTem) {
      equiparItemLoja(usuario?.email, item.categoria, item.id);
      const acaoTexto =
        item.categoria === 'mesa2d' && estaEquipado(item)
          ? `${item.nome} removido da mesa 2D.`
          : `${item.nome} equipado com sucesso!`;
      setFeedback(acaoTexto);
      avisarProgresso(acaoTexto);
      return;
    }

    const res = comprarItemLoja(usuario?.email, item.id, item.categoria, item.preco);
    if (!res.ok) {
      setFeedback(res.motivo || 'Saldo insuficiente de K-Coins.');
      return;
    }
    const msg = `${item.nome} desbloqueado e equipado por ${item.preco} K-Coins!`;
    setFeedback(msg);
    avisarProgresso(msg);
  };

  return (
    <section
      id="loja-kcoins"
      className="mt-12 rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-xs sm:p-8"
      aria-labelledby="titulo-loja-kcoins"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <span className="eyebrow">Recompensas · Personalização 3D e 2D</span>
          <h2 id="titulo-loja-kcoins" className="display mt-1 text-[1.45rem] font-[800] text-[var(--fg)]">
            Loja de K-Coins
          </h2>
          <p className="mt-1 max-w-[60ch] text-[0.9rem] text-[var(--fg2)]">
            Use os K-Coins ganhos no Operação Gabinete e na Estrada de Dados para desbloquear skins do gabinete 3D e itens extras na mesa gamer 2D.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-[#ff6a13]/35 bg-[#ff6a13]/10 px-4 py-2 text-right">
            <span className="mono block text-[0.64rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
              Saldo disponível
            </span>
            <strong className="tnum text-[1.1rem] font-extrabold text-[var(--fg)]">
              {saldo.toLocaleString('pt-BR')} K-Coins
            </strong>
          </div>
          {!usuario && (
            <button type="button" onClick={abrirModalLogin} className="btn btn-secundario btn-pequeno">
              Salvar na nuvem
            </button>
          )}
        </div>
      </div>

      {/* Filtros + atalhos para visualizar os itens */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrar itens da Loja de K-Coins">
          {FILTROS.map((f) => {
            const ativo = filtro === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => setFiltro(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-[0.78rem] font-bold transition-colors ${
                  ativo
                    ? 'bg-[#111] text-white'
                    : 'border border-[var(--line)] bg-[var(--ink)] text-[var(--fg2)] hover:text-[var(--fg)]'
                }`}
              >
                {f.rotulo}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 text-[0.78rem]">
          <a href="#gamer" className="btn btn-secundario btn-pequeno">
            Ver skins no 3D →
          </a>
          <a href="#jogo" className="btn btn-secundario btn-pequeno">
            Ver mesa no 2D →
          </a>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-700/25 bg-emerald-50 px-4 py-2.5 text-[0.84rem] font-semibold text-emerald-900"
        >
          {feedback}
        </div>
      )}

      {/* Grid de itens */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {itensVisiveis.map((item) => {
          const jaTem = Boolean(item.padrao) || possuidos.has(item.id);
          const equipado = estaEquipado(item);
          const podeComprar = saldo >= item.preco;

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                equipado
                  ? 'border-[#ff6a13] bg-[#fff8f3] shadow-[0_8px_24px_-12px_rgba(255,106,19,0.35)]'
                  : 'border-[var(--line)] bg-[var(--ink)]/50 hover:border-[rgba(17,17,17,0.28)]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-black/15 text-lg shadow-xs"
                      style={{
                        background: item.previewSecundaria
                          ? `linear-gradient(135deg, ${item.previewCor} 0%, ${item.previewSecundaria} 100%)`
                          : item.previewCor,
                      }}
                      aria-hidden
                    >
                      {item.icone}
                    </span>
                    <div>
                      <span className="mono block text-[0.64rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
                        {item.alvo === '3D' ? 'Gabinete 3D' : 'Mesa 2D'}
                      </span>
                      <h3 className="text-[0.94rem] font-extrabold leading-tight text-[var(--fg)]">
                        {item.nome}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`mono shrink-0 rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold ${
                      equipado
                        ? 'bg-[#ff6a13] text-[#111]'
                        : jaTem
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-[#111] text-white'
                    }`}
                  >
                    {equipado ? 'Equipado' : jaTem ? 'Liberado' : `${item.preco} K`}
                  </span>
                </div>

                <p className="mt-2.5 text-[0.82rem] leading-relaxed text-[var(--fg2)]">{item.descricao}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => aoInteragir(item)}
                  disabled={!jaTem && !podeComprar}
                  className={`w-full rounded-full px-3.5 py-2 text-[0.8rem] font-bold transition-colors ${
                    equipado
                      ? item.categoria === 'mesa2d'
                        ? 'border border-[#111]/20 bg-white text-[#111] hover:bg-slate-100'
                        : 'cursor-default bg-emerald-700 text-white'
                      : jaTem
                        ? 'bg-[#111] text-white hover:bg-[#262626]'
                        : podeComprar
                          ? 'bg-[#ff6a13] text-[#111] hover:bg-[#ff7f33]'
                          : 'cursor-not-allowed bg-slate-200 text-slate-500'
                  }`}
                >
                  {equipado
                    ? item.categoria === 'mesa2d'
                      ? 'Remover da mesa'
                      : '✓ Equipado no 3D'
                    : jaTem
                      ? 'Equipar agora'
                      : podeComprar
                        ? `Desbloquear (${item.preco} K-Coins)`
                        : `Faltam ${item.preco - saldo} K-Coins`}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

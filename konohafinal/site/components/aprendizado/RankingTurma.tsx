'use client';

import { useCallback, useEffect, useState } from 'react';
import { abrirModalLogin, useUsuario } from '@/lib/auth';
import { DADOS_PATENTES, type PatenteNinja } from '@/lib/konoha/quizProgresso';

interface ItemRanking {
  posicao: number;
  nome: string;
  foto: string | null;
  totalXp: number;
  nivel: number;
  patente: string;
  conquistas: number;
  totalJogos: number;
  ehVoce: boolean;
  ehAdmin?: boolean;
}

interface RespostaRanking {
  ranking: ItemRanking[];
  totalParticipantes: number;
  minhaPosicao: {
    posicao: number;
    totalXp: number;
    conquistas: number;
    patente: string;
  } | null;
  offline?: boolean;
}

function dadosPatente(patente: string) {
  return DADOS_PATENTES[patente as PatenteNinja] || DADOS_PATENTES.ESTUDANTE;
}

export default function RankingTurma() {
  const usuario = useUsuario();
  const [dados, setDados] = useState<RespostaRanking | null>(null);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const resp = await fetch('/api/ranking', { credentials: 'include', cache: 'no-store' });
      if (!resp.ok) throw new Error('Falha ao carregar ranking');
      const json = (await resp.json()) as RespostaRanking;
      setDados(json);
    } catch {
      setDados({ ranking: [], totalParticipantes: 0, minhaPosicao: null, offline: true });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar, usuario?.email]);

  const lista = dados?.ranking || [];

  return (
    <section
      id="ranking-turma"
      className="mt-10 rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-xs sm:p-8"
      aria-labelledby="titulo-ranking-turma"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <span className="eyebrow">Organização de Computadores · PostgreSQL ao vivo</span>
          <h2 id="titulo-ranking-turma" className="display mt-1 text-[1.45rem] font-[800] text-[var(--fg)]">
            Ranking da Turma
          </h2>
          <p className="mt-1 max-w-[60ch] text-[0.9rem] text-[var(--fg2)]">
            Placar geral dos estudantes com mais XP e conquistas na disciplina. Entre com sua conta Google para sincronizar sua pontuação no banco.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {dados?.minhaPosicao && (
            <div className="rounded-xl border border-[#ff6a13]/35 bg-[#ff6a13]/10 px-3.5 py-2 text-right">
              <span className="mono block text-[0.62rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
                Sua posição
              </span>
              <strong className="tnum text-[0.95rem] font-extrabold text-[var(--fg)]">
                #{dados.minhaPosicao.posicao} · {dados.minhaPosicao.totalXp.toLocaleString('pt-BR')} XP
              </strong>
            </div>
          )}
          <button
            type="button"
            onClick={() => void carregar()}
            disabled={carregando}
            className="btn btn-secundario btn-pequeno"
          >
            {carregando ? 'Atualizando…' : '↻ Atualizar placar'}
          </button>
          {!usuario && (
            <button type="button" onClick={abrirModalLogin} className="btn btn-primario btn-pequeno">
              Entrar para competir
            </button>
          )}
        </div>
      </div>

      {carregando && lista.length === 0 ? (
        <div className="py-10 text-center text-[0.9rem] text-[var(--muted)]" role="status">
          Carregando placar da turma no PostgreSQL…
        </div>
      ) : lista.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--ink)]/60 p-8 text-center">
          <p className="text-[0.95rem] font-bold text-[var(--fg)]">
            {dados?.offline
              ? 'Placar temporariamente indisponível offline.'
              : 'Nenhum estudante pontuou ainda no placar da turma.'}
          </p>
          <p className="mt-1 text-[0.84rem] text-[var(--fg2)]">
            Complete uma fase do Quiz ou dos mini-games conectado com sua conta Google para inaugurar o ranking!
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-[var(--line)] text-[0.7rem] uppercase tracking-wider text-[var(--muted)] mono">
                <th className="py-2.5 pr-3">Pos.</th>
                <th className="py-2.5 px-3">Estudante</th>
                <th className="py-2.5 px-3">Patente</th>
                <th className="py-2.5 px-3 text-right">Conquistas</th>
                <th className="py-2.5 pl-3 text-right">XP Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {lista.map((item) => {
                const pat = dadosPatente(item.patente);
                const medalha =
                  item.posicao === 1 ? '🥇' : item.posicao === 2 ? '🥈' : item.posicao === 3 ? '🥉' : `#${item.posicao}`;
                return (
                  <tr
                    key={`${item.posicao}-${item.nome}`}
                    className={item.ehVoce ? 'bg-[#ff6a13]/10 font-semibold' : 'hover:bg-[var(--ink)]/60'}
                  >
                    <td className="tnum py-3 pr-3 font-extrabold text-[var(--fg)]">{medalha}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        {item.foto ? (
                          <img
                            src={item.foto}
                            alt={`Foto de ${item.nome}`}
                            className="h-8 w-8 rounded-full border border-[var(--line)] object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#111] text-xs font-bold text-white"
                            aria-hidden
                          >
                            {item.nome.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <span className="inline-flex flex-wrap items-center gap-1.5 font-bold text-[var(--fg)]">
                          <span>{item.nome}</span>
                          {item.ehAdmin && (
                            <span className="mono rounded-full border border-amber-500/50 bg-[#111] px-2 py-0.5 text-[0.62rem] font-extrabold tracking-wider text-amber-300">
                              ADMIN
                            </span>
                          )}
                          {item.ehVoce && (
                            <span className="mono rounded-full bg-[#ff6a13] px-2 py-0.5 text-[0.62rem] font-extrabold text-[#111]">
                              VOCÊ
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--ink)] px-2.5 py-0.5 text-[0.76rem] font-bold text-[var(--fg)]">
                        <span aria-hidden>{pat.emoji}</span>
                        {pat.nome}
                      </span>
                    </td>
                    <td className="tnum py-3 px-3 text-right font-bold text-[var(--fg2)]">
                      {item.conquistas}
                    </td>
                    <td className="tnum py-3 pl-3 text-right font-extrabold text-[var(--lilac)]">
                      {item.totalXp.toLocaleString('pt-BR')} XP
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-right text-[0.74rem] text-[var(--muted)]">
            Exibindo top {lista.length} de {dados?.totalParticipantes || lista.length} participantes · Nenhum e-mail ou dado sensível é exposto.
          </p>
        </div>
      )}
    </section>
  );
}

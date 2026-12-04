'use client';
import { useSyncExternalStore } from 'react';
import Modal from './ui/Modal';

export type AbaLegal = 'privacidade' | 'termos' | 'cookies' | 'propriedade';

let abaAtiva: AbaLegal | null = null;
const ouvintes = new Set<() => void>();

function notificar() {
  ouvintes.forEach((cb) => cb());
}

export function abrirLegal(aba: AbaLegal = 'privacidade') {
  abaAtiva = aba;
  notificar();
}

export function fecharLegal() {
  abaAtiva = null;
  notificar();
}

function useAbaLegal(): AbaLegal | null {
  return useSyncExternalStore(
    (cb) => {
      ouvintes.add(cb);
      return () => {
        ouvintes.delete(cb);
      };
    },
    () => abaAtiva,
    () => null,
  );
}

const ABAS: { id: AbaLegal; rotulo: string }[] = [
  { id: 'privacidade', rotulo: 'Privacidade & LGPD' },
  { id: 'termos', rotulo: 'Termos & Reembolso' },
  { id: 'cookies', rotulo: 'Cookies & Tracking' },
  { id: 'propriedade', rotulo: 'Imagens & Jurídico' },
];

export default function LegalModal() {
  const aba = useAbaLegal();

  return (
    <Modal
      aberto={aba !== null}
      aoFechar={fecharLegal}
      titulo="Transparência, LGPD e Avisos Legais — Konoha Hardware"
      largura={720}
    >
      <div role="tablist" aria-label="Documentos legais" className="flex flex-wrap gap-1.5 border-b border-[var(--line)] pb-3">
        {ABAS.map((item) => {
          const ativa = aba === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={ativa}
              onClick={() => abrirLegal(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                ativa
                  ? 'bg-[#111] text-white'
                  : 'border border-[var(--line)] bg-[var(--ink)] text-[var(--fg2)] hover:border-[#111]'
              }`}
            >
              {item.rotulo}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3 text-[0.88rem] leading-relaxed text-[var(--fg2)]">
        {aba === 'privacidade' && (
          <>
            <h3 className="text-base font-extrabold text-[var(--fg)]">Política de Privacidade e Conformidade LGPD (Lei nº 13.709/2018)</h3>
            <p>
              O <strong>Konoha Hardware</strong> é um projeto acadêmico sem fins lucrativos desenvolvido por estudantes de{' '}
              <strong>Engenharia de Software da UniLins</strong>, sob orientação da professora <strong>Gil Fortunato</strong>,
              na disciplina de <strong>Organização de Computadores</strong>.
            </p>
            <ul className="lista-pontos space-y-1.5">
              <li>
                <strong>Minimização de dados (só o necessário):</strong> ao entrar com o Google (OAuth 2.0), coletamos apenas
                identificador único (<code>sub</code>), nome, e-mail, foto pública do perfil e, opcionalmente, telefone informado
                por você.
              </li>
              <li>
                <strong>Segurança e criptografia:</strong> tokens OAuth e telefone opcional são criptografados no servidor com{' '}
                <strong>AES-256-GCM</strong> antes da gravação em banco PostgreSQL. Nenhum token sensível é armazenado em{' '}
                <code>localStorage</code>.
              </li>
              <li>
                <strong>Finalidade exclusiva:</strong> os dados servem apenas para autenticação, sincronização de perfil, envio
                de orçamento em PDF solicitado pelo próprio usuário e progresso educacional. Nunca vendemos ou compartilhamos
                dados com terceiros.
              </li>
              <li>
                <strong>Direitos do titular (Art. 18 da LGPD):</strong> você pode consultar, corrigir, ocultar seu telefone,
                exportar suas preferências ou encerrar sua sessão a qualquer momento pelo menu <strong>Perfil</strong>, ou
                solicitar remoção definitiva via repositório oficial no GitHub.
              </li>
            </ul>
          </>
        )}

        {aba === 'termos' && (
          <>
            <h3 className="text-base font-extrabold text-[var(--fg)]">Termos de Serviço e Política de Reembolso</h3>
            <ul className="lista-pontos space-y-1.5">
              <li>
                <strong>Uso gratuito e educacional:</strong> o Konoha Hardware é 100% gratuito e voltado ao ensino de
                Arquitetura e Organização de Computadores.
              </li>
              <li>
                <strong>Política de reembolso (sem transações comerciais):</strong> a plataforma <strong>não comercializa</strong>{' '}
                peças de hardware, não cobra assinaturas e não processa pagamentos financeiros. Portanto, não há cobranças nem
                operações sujeitas a estorno/reembolso nesta plataforma.
              </li>
              <li>
                <strong>Sem promessas ou avaliações falsas:</strong> todos os preços exibidos são <em>valores de referência
                educacionais</em> e os indicadores de FPS/desempenho são <em>estimativas didáticas</em>. Não exibimos avaliações
                fictícias de clientes nem garantimos preços de mercado. Confira sempre valores, estoque e compatibilidade física
                diretamente nas lojas e fabricantes antes de comprar.
              </li>
            </ul>
          </>
        )}

        {aba === 'cookies' && (
          <>
            <h3 className="text-base font-extrabold text-[var(--fg)]">Aviso de Cookies e Ausência de Scripts de Tracking</h3>
            <ul className="lista-pontos space-y-1.5">
              <li>
                <strong>Cookie estritamente necessário:</strong> utilizamos apenas o cookie <code>konoha_session</code>{' '}
                (<code>HttpOnly</code>, <code>SameSite=Lax</code> e <code>Secure</code> em produção) para manter sua sessão
                autenticada com segurança.
              </li>
              <li>
                <strong>Armazenamento local funcional:</strong> preferências não sensíveis (som, redução de animações,
                montagem atual e progresso local) podem ser salvas no navegador para conveniência do estudante.
              </li>
              <li>
                <strong>Zero scripts de rastreamento:</strong> não carregamos Google Analytics, Meta Pixel, anúncios,
                fingerprinting ou qualquer script de tracking comportamental de terceiros.
              </li>
            </ul>
          </>
        )}

        {aba === 'propriedade' && (
          <>
            <h3 className="text-base font-extrabold text-[var(--fg)]">Copyright de Imagens, Marcas e Mitigação de Riscos Jurídicos</h3>
            <ul className="lista-pontos space-y-1.5">
              <li>
                <strong>Marcas e imagens de hardware:</strong> nomes, logotipos e fotografias de referência de componentes
                (AMD, Intel, NVIDIA, ASUS, Corsair, Kingston, Gigabyte, MSI, Samsung, entre outros) pertencem exclusivamente aos
                seus respectivos detentores de direitos e são utilizados apenas em contexto didático-informativo sem fins
                comerciais.
              </li>
              <li>
                <strong>Temática visual acadêmica:</strong> referências lúdicas à “Vila da Folha / Konoha” têm caráter
                estritamente educacional e de homenagem acadêmica, sem vínculo oficial, patrocínio ou endosso comercial pelos
                detentores da obra original.
              </li>
              <li>
                <strong>Fotografias da equipe:</strong> exibidas na aba <em>Sobre o Projeto</em> com consentimento dos
                próprios estudantes participantes.
              </li>
              <li>
                <strong>Identificação institucional:</strong> Projeto acadêmico — Curso de Engenharia de Software · Centro
                Universitário de Lins (UniLins) · Disciplina: Organização de Computadores · Orientação: Prof.ª Gil Fortunato.
              </li>
            </ul>
          </>
        )}
      </div>

      <div className="mt-5 flex justify-end border-t border-[var(--line)] pt-3">
        <button type="button" onClick={fecharLegal} className="btn btn-primario btn-pequeno">
          Fechar
        </button>
      </div>
    </Modal>
  );
}

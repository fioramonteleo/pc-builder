'use client';
import { abrirLegal } from './LegalModal';
import { MENU } from './Nav';

export default function Footer() {
  return (
    <footer className="gutter relative z-10 border-t border-[var(--line)] bg-[var(--ink)] pb-[max(28px,env(safe-area-inset-bottom,0px))] pt-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-[46ch]">
            <a href="#inicio" className="display text-[1rem] font-[800] uppercase tracking-wide text-[var(--fg)]">
              Konoha<span className="text-[var(--lilac)]">.</span>HW
            </a>
            <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--fg2)]">
              Projeto acadêmico gratuito de <strong>Engenharia de Software (UniLins)</strong> — disciplina de{' '}
              <strong>Organização de Computadores</strong>, sob orientação da Prof.ª <strong>Gil Fortunato</strong>.
            </p>
            <p className="mt-1.5 text-[0.8rem] leading-relaxed text-[var(--muted)]">
              Preços de referência e FPS estimados exclusivamente para fins didáticos. Não realizamos vendas nem cobranças.
              Marcas e imagens de componentes pertencem aos seus respectivos fabricantes.
            </p>
          </div>

          <div className="flex flex-wrap gap-10">
            <nav aria-label="Seções do rodapé">
              <span className="mono mb-1.5 block text-[0.68rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
                Navegação
              </span>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5">
                {MENU.map((t) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      className="inline-flex min-h-[36px] items-center text-[0.86rem] font-medium text-[var(--fg2)] hover:text-[var(--lilac)]"
                    >
                      {t.rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Documentos legais e LGPD">
              <span className="mono mb-1.5 block text-[0.68rem] font-bold uppercase tracking-wider text-[var(--lilac)]">
                Legal &amp; LGPD
              </span>
              <ul className="space-y-0.5">
                <li>
                  <button
                    type="button"
                    onClick={() => abrirLegal('privacidade')}
                    className="inline-flex min-h-[34px] items-center text-[0.86rem] font-medium text-[var(--fg2)] underline-offset-4 hover:text-[var(--lilac)] hover:underline"
                  >
                    Política de Privacidade (LGPD)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => abrirLegal('termos')}
                    className="inline-flex min-h-[34px] items-center text-[0.86rem] font-medium text-[var(--fg2)] underline-offset-4 hover:text-[var(--lilac)] hover:underline"
                  >
                    Termos de Serviço &amp; Isenção
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => abrirLegal('cookies')}
                    className="inline-flex min-h-[34px] items-center text-[0.86rem] font-medium text-[var(--fg2)] underline-offset-4 hover:text-[var(--lilac)] hover:underline"
                  >
                    Aviso de Cookies
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => abrirLegal('propriedade')}
                    className="inline-flex min-h-[34px] items-center text-[0.86rem] font-medium text-[var(--fg2)] underline-offset-4 hover:text-[var(--lilac)] hover:underline"
                  >
                    Propriedade Intelectual &amp; Imagens
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

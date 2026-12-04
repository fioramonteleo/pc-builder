'use client';
import { useEffect, useState } from 'react';
import { abrirLegal } from './LegalModal';

const CHAVE_CIENTE_COOKIES = 'konoha_cookies_ciente_v1';

export default function AvisoCookies() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(CHAVE_CIENTE_COOKIES) !== '1') {
        setVisivel(true);
      }
    } catch {
      setVisivel(false);
    }
  }, []);

  if (!visivel) return null;

  function aceitar() {
    try {
      localStorage.setItem(CHAVE_CIENTE_COOKIES, '1');
    } catch {
      /* ignora */
    }
    setVisivel(false);
  }

  return (
    <aside
      role="region"
      aria-label="Aviso de cookies e privacidade"
      className="gutter fixed inset-x-0 bottom-3 z-50 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto flex max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#111] bg-white px-4 py-3 text-xs text-[var(--fg2)] shadow-[4px_4px_0_var(--violet)] sm:px-5">
        <p className="min-w-[220px] flex-1 leading-relaxed">
          <strong className="text-[var(--fg)]">Privacidade &amp; Cookies (LGPD):</strong> usamos apenas cookie{' '}
          <code className="mono font-semibold text-[var(--fg)]">HttpOnly</code> essencial para login e preferências locais.{' '}
          <strong>Zero scripts de rastreamento ou anúncios.</strong>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => abrirLegal('privacidade')}
            className="btn btn-secundario btn-pequeno !py-1.5 text-xs"
          >
            Política de Privacidade
          </button>
          <button
            type="button"
            onClick={aceitar}
            className="btn btn-primario btn-pequeno !py-1.5 text-xs"
          >
            Entendi
          </button>
        </div>
      </div>
    </aside>
  );
}

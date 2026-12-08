'use client';

export const EVENTO_ENVIO_REGISTRADO = 'konoha:envio-registrado';

export type RegistroEnvio = { id: string; data: string };

export function prefixoEnvios(email: string) {
  return `konoha_envio_v1_${encodeURIComponent(email.trim().toLowerCase())}:`;
}

function enviarHistoricoParaNuvem(registros: RegistroEnvio[]) {
  if (typeof window === 'undefined') return;
  void fetch('/api/user-data', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailHistory: registros }),
  }).catch(() => {});
}

export function registrarEnvio(email: string, id: string) {
  const data = new Date().toISOString();
  try {
    localStorage.setItem(prefixoEnvios(email) + id, data);
  } catch {
    /* ignora */
  }
  window.dispatchEvent(new Event(EVENTO_ENVIO_REGISTRADO));
  enviarHistoricoParaNuvem(lerHistoricoEnvios(email));
}

export function lerHistoricoEnvios(email: string): RegistroEnvio[] {
  const prefixo = prefixoEnvios(email);
  const registros: RegistroEnvio[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (!chave?.startsWith(prefixo)) continue;
      const data = localStorage.getItem(chave);
      if (data && Number.isFinite(Date.parse(data))) registros.push({ id: chave.slice(prefixo.length), data });
    }
  } catch {
    return [];
  }
  return registros.sort((a, b) => Date.parse(b.data) - Date.parse(a.data) || a.id.localeCompare(b.id));
}

export async function sincronizarHistoricoEnviosNuvem(email: string): Promise<void> {
  if (typeof window === 'undefined' || !email) return;
  try {
    const resp = await fetch('/api/user-data', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!resp.ok) return;
    const payload = (await resp.json()) as { emailHistory?: RegistroEnvio[] };
    const nuvem = Array.isArray(payload.emailHistory) ? payload.emailHistory : [];
    const local = lerHistoricoEnvios(email);

    const mapa = new Map<string, string>();
    for (const item of nuvem) {
      if (item?.id && item?.data && Number.isFinite(Date.parse(item.data))) {
        mapa.set(item.id, item.data);
      }
    }
    let localTemExtras = false;
    for (const item of local) {
      if (!mapa.has(item.id)) localTemExtras = true;
      mapa.set(item.id, item.data);
    }

    const prefixo = prefixoEnvios(email);
    let mudouLocal = false;
    mapa.forEach((data, id) => {
      try {
        if (!localStorage.getItem(prefixo + id)) {
          localStorage.setItem(prefixo + id, data);
          mudouLocal = true;
        }
      } catch {
        /* ignora */
      }
    });

    if (mudouLocal) {
      window.dispatchEvent(new Event(EVENTO_ENVIO_REGISTRADO));
    }
    if (localTemExtras && mapa.size > 0) {
      const combinado = Array.from(mapa.entries())
        .map(([id, data]) => ({ id, data }))
        .sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
      enviarHistoricoParaNuvem(combinado);
    }
  } catch {
    /* segue offline */
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('konoha:auth-change', (e: Event) => {
    const custom = e as CustomEvent<{ email?: string; demo?: boolean } | null>;
    const usuario = custom.detail;
    if (usuario?.email && !usuario.demo) {
      void sincronizarHistoricoEnviosNuvem(usuario.email);
    }
  });
}

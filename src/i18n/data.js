/* ============================================================
   Conteúdo longo traduzido (orações, santos, milagres...).
   Fica em src/data/<idioma>/<nome>.js, com os mesmos ids dos
   dados em português, e é baixado só por quem usa o idioma.
   O que não tiver tradução continua em português.
   ============================================================ */

import { use } from 'react';
import { DEFAULT_LOCALE } from './locales.js';
import { useLocale } from './index.jsx';

const loaders = import.meta.glob('../data/*/*.js');
const pending = new Map();

export function loadLocalizedData(locale, name) {
  if (locale === DEFAULT_LOCALE) return Promise.resolve(null);
  const id = `${locale}/${name}`;
  if (!pending.has(id)) {
    const loader = loaders[`../data/${id}.js`];
    const promise = (loader ? loader() : Promise.resolve(null)).then(
      (mod) => {
        promise.status = 'fulfilled'; // o use() do React lê na hora, sem suspender de novo
        promise.value = mod;
        return mod;
      },
      (err) => {
        console.error(`Falha ao carregar ${id}:`, err);
        pending.delete(id);
        promise.status = 'fulfilled';
        promise.value = null;
        return null;
      },
    );
    pending.set(id, promise);
  }
  return pending.get(id);
}

/**
 * Módulo de src/data/<idioma>/<nome>.js no idioma atual (ou null em português / sem tradução).
 * Na primeira vez, suspende até o arquivo chegar.
 */
export function useLocalizedData(name) {
  const { locale } = useLocale();
  if (locale === DEFAULT_LOCALE) return null;
  return use(loadLocalizedData(locale, name));
}

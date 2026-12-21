/* ============================================================
   Carregador do conteúdo longo traduzido (src/data/<idioma>/<nome>.js),
   sem React: usado pelo hook useLocalizedData (data.js) e pelos
   títulos das páginas (usePageMeta), também no pré-render.
   ============================================================ */

import { DEFAULT_LOCALE } from './locales.js';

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

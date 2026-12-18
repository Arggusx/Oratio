/* ============================================================
   Carregamento dos dicionários e tradução, sem React (também usado
   pelo usePageMeta e pelo scripts/prerender-meta.mjs).
   - O texto em português é a própria chave: t('Leituras') mostra
     "Leituras" em português e "Readings" em inglês. O português
     não baixa nenhum dicionário.
   - Os dicionários ficam em src/locales/<idioma>/<área>.js e cada
     um vira um arquivo próprio no build (só é baixado quem usa).
   - Variáveis: t('Olá, {nome}', { nome }).
   - Sem tradução, aparece o português (e um aviso no console em dev).
   ============================================================ */

import { DEFAULT_LOCALE } from './locales.js';

const loaders = import.meta.glob('../locales/*/*.js');
const pending = new Map(); // "en/common" -> Promise
const loaded = new Map(); // "en/common" -> dicionário

/** Baixa (uma vez) o dicionário de uma área. O português não tem dicionário. */
export function loadNamespace(locale, ns) {
  if (locale === DEFAULT_LOCALE) return Promise.resolve(null);
  const id = `${locale}/${ns}`;
  if (!pending.has(id)) {
    const loader = loaders[`../locales/${id}.js`];
    const promise = (loader ? loader().then((m) => m.default) : Promise.resolve({})).then(
      (dict) => {
        loaded.set(id, dict);
        // Marca como resolvida: o use() do React lê o valor na hora, sem suspender de novo.
        promise.status = 'fulfilled';
        promise.value = dict;
        return dict;
      },
      (err) => {
        // Falha de rede: mostra em português e tenta de novo na próxima vez.
        console.error(`Falha ao carregar as traduções ${id}:`, err);
        pending.delete(id);
        loaded.set(id, {});
        promise.status = 'fulfilled';
        promise.value = {};
        return {};
      },
    );
    pending.set(id, promise);
  }
  return pending.get(id);
}

/** Dicionário já baixado (ou undefined). */
export function loadedNamespace(locale, ns) {
  return loaded.get(`${locale}/${ns}`);
}

export function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (all, key) => (vars[key] != null ? String(vars[key]) : all));
}

const warned = new Set();

/**
 * Função de tradução. `fallback` é o dicionário common: um texto que já está lá
 * (menus, rótulos de filtro, etc.) não precisa ser repetido em cada área.
 */
export function makeT(dict, id, fallback) {
  const has = (d, k) => d && Object.prototype.hasOwnProperty.call(d, k);
  const lookup = (text) => {
    if (!dict) return text;
    if (has(dict, text)) return dict[text];
    if (has(fallback, text)) return fallback[text];
    if (import.meta.env.DEV && !warned.has(`${id}:${text}`)) {
      warned.add(`${id}:${text}`);
      console.warn(`[i18n] sem tradução em ${id}:`, text);
    }
    return text;
  };
  const t = (text, vars) => interpolate(lookup(text), vars);
  t.raw = lookup; // texto traduzido sem interpolar (usado pelo t.rich do React)
  return t;
}

/** Tradução fora do React (utils, dados). Usa o dicionário só se já tiver sido baixado. */
export function translate(locale, ns, text, vars) {
  if (locale === DEFAULT_LOCALE) return interpolate(text, vars);
  return makeT(loaded.get(`${locale}/${ns}`) ?? null, `${locale}/${ns}`, loaded.get(`${locale}/common`))(text, vars);
}

export { msg } from './msg.js';

/* ============================================================
   Idioma atual e traduções nos componentes.
   O carregamento dos dicionários fica em translate.js (sem React).
   ============================================================ */

import { cloneElement, createContext, isValidElement, use, useCallback, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DEFAULT_LOCALE, LOCALES } from './locales.js';
import { localeFromPath, switchPath, localizePath } from './routes.js';
import { saveLocale } from './detect.js';
import { interpolate, loadNamespace, makeT } from './translate.js';

export { loadNamespace, translate, msg } from './translate.js';

const LocaleContext = createContext({
  locale: DEFAULT_LOCALE,
  info: LOCALES[DEFAULT_LOCALE],
  setLocale: () => {},
  path: (to) => to,
});

export function LocaleProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const locale = localeFromPath(location.pathname);

  useEffect(() => {
    document.documentElement.lang = LOCALES[locale].tag;
  }, [locale]);

  const setLocale = useCallback(
    async (next) => {
      saveLocale(next);
      if (next === locale) return;
      await loadNamespace(next, 'common'); // a moldura do site já aparece traduzida
      navigate(switchPath(location.pathname + location.search + location.hash, next));
    },
    [locale, location, navigate],
  );

  const value = useMemo(
    () => ({
      locale,
      info: LOCALES[locale],
      setLocale,
      path: (to) => localizePath(to, locale),
    }),
    [locale, setLocale],
  );

  return <LocaleContext value={value}>{children}</LocaleContext>;
}

/** { locale: 'pt' | 'en', info: { tag, label... }, setLocale, path(caminhoEmPortugues) } */
export function useLocale() {
  return useContext(LocaleContext);
}

/**
 * Função de tradução de uma área (src/locales/<idioma>/<ns>.js).
 * Na primeira vez em inglês, suspende até o dicionário chegar (o <Suspense> da página mostra o carregador).
 */
export function useT(ns = 'common') {
  const { locale } = useLocale();
  const id = `${locale}/${ns}`;
  let dict = null;
  let common = null;
  // Sempre o use() (o React pede a mesma sequência a cada tentativa); já baixado, não suspende.
  if (locale !== DEFAULT_LOCALE) {
    dict = use(loadNamespace(locale, ns));
    common = use(loadNamespace(locale, 'common'));
  }
  return useMemo(() => withRich(makeT(dict, id, common)), [dict, id, common]);
}

/**
 * Frase com marcação, numa chave só (a tradução pode mudar a ordem das palavras):
 *   t.rich('Leia <b>com calma</b> e veja <link>as orações</link>.', {
 *     b: (c) => <strong>{c}</strong>, link: (c) => <Link to="/x">{c}</Link>, n: 3 })
 * Cada tag (sem aninhar) vira o retorno da função de mesmo nome; {n} é interpolado.
 */
function withRich(t) {
  t.rich = (text, parts = {}) => {
    const full = interpolate(t.raw(text), parts);
    const out = [];
    let last = 0;
    for (const m of full.matchAll(/<(\w+)>(.*?)<\/\1>/gs)) {
      if (m.index > last) out.push(full.slice(last, m.index));
      const render = parts[m[1]];
      const node = typeof render === 'function' ? render(m[2]) : m[2];
      out.push(isValidElement(node) ? cloneElement(node, { key: out.length }) : node);
      last = m.index + m[0].length;
    }
    if (last < full.length) out.push(full.slice(last));
    return out;
  };
  return t;
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Datas no idioma atual: nomes dos meses ("Janeiro" / "January"), iniciais dos dias
 * da semana (D S T... / S M T...) e format(data, opções) com Intl.
 */
export function useDates() {
  const { info } = useLocale();
  return useMemo(() => {
    const tag = info.tag;
    const fmt = (opts) => new Intl.DateTimeFormat(tag, opts);
    const months = Array.from({ length: 12 }, (_, i) => capitalize(fmt({ month: 'long' }).format(new Date(2000, i, 1))));
    // 2 de janeiro de 2000 foi um domingo.
    const weekdaysNarrow = Array.from({ length: 7 }, (_, i) => fmt({ weekday: 'narrow' }).format(new Date(2000, 0, 2 + i)));
    return { tag, months, weekdaysNarrow, format: (date, opts) => fmt(opts).format(date) };
  }, [info.tag]);
}

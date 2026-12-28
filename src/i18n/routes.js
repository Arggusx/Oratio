/* ============================================================
   Endereços de cada idioma. O código do site usa sempre o caminho
   em português ("canônico", ex.: /home/oracoes); os componentes
   Link/NavLink/Navigate de src/i18n/router.jsx trocam pelo caminho
   do idioma atual (ex.: /en/rosary-and-prayers).
   Arquivo sem React: também é usado pelos scripts de sitemap e prerender.
   ============================================================ */

import { DEFAULT_LOCALE, LOCALES, LOCALE_IDS } from './locales.js';
import { PARAM_SLUGS } from './slugs.js';

// [caminho em português, caminho em inglês sem o /en]. Segmentos ":nome" passam iguais.
// A ordem importa só para padrões que se sobrepõem (o mais específico primeiro).
export const ROUTE_TABLE = [
  ['/', '/'],
  ['/home/misterio', '/mysteries'],
  ['/home/leituras', '/daily-readings'],
  ['/home/ordinario-da-missa', '/order-of-mass'],
  ['/home/oracoes', '/rosary-and-prayers'],
  ['/home/escola-da-fe', '/school-of-faith'],
  ['/home/curiosidades', '/curiosities'],
  ['/home/calendario', '/calendar'],
  ['/home/santos', '/saints'],
  ['/home/santos/:slug', '/saints/:slug'],
  ['/home/canticos', '/hymns'],
  ['/home/canticos/:id', '/hymns/:id'],
  ['/privacidade', '/privacy'],
  ['/creditos', '/credits'],
  ['/home/confissao', '/confession'],
  ['/jornada', '/journey'],
  ['/comunidade', '/community'],
  ['/home/novenas', '/novenas'],
  ['/home/novenas/:id', '/novenas/:id'],
  ['/home/trilhas', '/trails'],
  ['/home/trilhas/:id', '/trails/:id'],
  ['/home/trilhas/:id/quiz/:level', '/trails/:id/quiz/:level'],
  ['/home/quiz/aleatorio', '/quiz/random'],
  ['/home/misterio/foco/*', '/mysteries/focus/*'],
  ['/home/trilhas/*', '/trails/*'],
  ['/home/quiz/*', '/quiz/*'],
];

const byLocale = {
  pt: ROUTE_TABLE.map(([pt]) => pt),
  en: ROUTE_TABLE.map(([, en]) => en),
};

/** Caminho do padrão (com :params) no idioma pedido, com o prefixo. Usado para montar as <Route>. */
export function routePattern(ptPattern, locale) {
  const i = byLocale.pt.indexOf(ptPattern);
  if (i < 0) throw new Error(`Rota sem tradução em src/i18n/routes.js: ${ptPattern}`);
  const path = byLocale[locale][i];
  const prefix = LOCALES[locale].prefix;
  if (!prefix) return path;
  return path === '/' ? prefix : prefix + path;
}

function compile(pattern) {
  const keys = [];
  const source = pattern
    .split('/')
    .map((seg) => {
      if (seg === '*') {
        keys.push('*');
        return '(.*)';
      }
      if (seg.startsWith(':')) {
        keys.push(seg.slice(1));
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { re: new RegExp(`^${source}/?$`), keys };
}

const compiled = Object.fromEntries(
  LOCALE_IDS.map((id) => [id, byLocale[id].map((p) => compile(p))]),
);

function fill(pattern, params) {
  return pattern
    .split('/')
    .map((seg) => {
      if (seg === '*') return params['*'] ?? '';
      if (seg.startsWith(':')) return params[seg.slice(1)] ?? seg;
      return seg;
    })
    .join('/');
}

/*
 * Slugs traduzidos (src/i18n/slugs.js): do português para o idioma e de volta.
 * Slug sem tradução passa igual nos dois sentidos (assim o endereço antigo,
 * com o slug em português, continua abrindo a página).
 */
const reverseSlugs = Object.fromEntries(
  Object.entries(PARAM_SLUGS).map(([locale, byPattern]) => [
    locale,
    Object.fromEntries(
      Object.entries(byPattern).map(([pattern, byKey]) => [
        pattern,
        Object.fromEntries(Object.entries(byKey).map(([key, map]) => [key, Object.fromEntries(Object.entries(map).map(([pt, local]) => [local, pt]))])),
      ]),
    ),
  ]),
);

function translateParams(params, ptPattern, table) {
  const byKey = table?.[ptPattern];
  if (!byKey) return params;
  return Object.fromEntries(Object.entries(params).map(([k, v]) => [k, byKey[k]?.[v] ?? v]));
}

function splitSuffix(to) {
  const m = String(to).match(/^([^?#]*)(.*)$/);
  return [m[1] || '/', m[2] || ''];
}

/**
 * Parâmetros da rota (useParams) com os slugs em português, para achar o santo ou a novena:
 * em /en/saints/saint-benedict, { slug: 'saint-benedict' } vira { slug: 'sao-bento' }.
 */
export function canonicalParams(params, ptPattern, locale) {
  return translateParams(params, ptPattern, reverseSlugs[locale]);
}

/** Idioma de um caminho do navegador, pelo prefixo (/en/...). */
export function localeFromPath(pathname) {
  for (const id of LOCALE_IDS) {
    const { prefix } = LOCALES[id];
    if (prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))) return id;
  }
  return DEFAULT_LOCALE;
}

/** Tira o prefixo do idioma: "/en/saints/x" -> "/saints/x". */
function stripPrefix(pathname, locale) {
  const { prefix } = LOCALES[locale];
  if (!prefix) return pathname;
  const rest = pathname.slice(prefix.length);
  return rest || '/';
}

/**
 * Caminho do navegador -> caminho canônico em português e idioma.
 * Caminhos que não estão na tabela voltam como estão (sem o prefixo), para a página 404.
 */
export function toCanonical(fullPath) {
  const [pathname, suffix] = splitSuffix(fullPath);
  const locale = localeFromPath(pathname);
  const local = stripPrefix(pathname, locale);
  if (locale === DEFAULT_LOCALE) return { locale, path: local + suffix, known: matchIndex(local, locale) >= 0 };
  const i = matchIndex(local, locale);
  if (i < 0) return { locale, path: local + suffix, known: false };
  const params = translateParams(paramsOf(local, locale, i), byLocale.pt[i], reverseSlugs[locale]);
  return { locale, path: fill(byLocale.pt[i], params) + suffix, known: true };
}

function matchIndex(pathname, locale) {
  return compiled[locale].findIndex(({ re }) => re.test(pathname));
}

function paramsOf(pathname, locale, i) {
  const { re, keys } = compiled[locale][i];
  const m = pathname.match(re);
  return Object.fromEntries(keys.map((k, j) => [k, m[j + 1]]));
}

/**
 * Caminho canônico em português -> caminho do idioma pedido.
 * Aceita query e #âncora. Caminhos fora da tabela (ou externos) voltam como estão, com o prefixo.
 */
export function localizePath(to, locale) {
  if (typeof to !== 'string' || !to.startsWith('/') || to.startsWith('//')) return to;
  if (locale === DEFAULT_LOCALE) return to;
  const [pathname, suffix] = splitSuffix(to);
  // Já está no idioma (ex.: vindo de location.pathname)
  if (localeFromPath(pathname) === locale) return to;
  const { prefix } = LOCALES[locale];
  const i = matchIndex(pathname, DEFAULT_LOCALE);
  if (i < 0) return (pathname === '/' ? prefix : prefix + pathname) + suffix;
  const params = translateParams(paramsOf(pathname, DEFAULT_LOCALE, i), byLocale.pt[i], PARAM_SLUGS[locale]);
  const path = fill(byLocale[locale][i], params);
  return (path === '/' ? prefix : prefix + path) + suffix;
}

/** O mesmo endereço em outro idioma (para o seletor e o hreflang). */
export function switchPath(fullPath, locale) {
  const { path } = toCanonical(fullPath);
  return localizePath(path, locale);
}

/*
 * Páginas já traduzidas, por idioma (caminhos canônicos ou padrões da tabela).
 * Entram no sitemap, com hreflang, e podem ser indexadas. As outras existem no idioma,
 * mas o conteúdo ainda está em português: ficam com noindex e fora do sitemap.
 * Fora por enquanto (en): Ordinário da Missa (as orações do dia vêm da API da liturgia,
 * só em português), cânticos (letras, subtítulos e histórico em português),
 * comunidade (pedidos escritos pelas pessoas), Jornada e trilhas (desligadas).
 */
export const TRANSLATED = {
  en: [
    '/',
    '/home/misterio',
    '/home/leituras',
    '/home/oracoes',
    '/home/escola-da-fe',
    '/home/calendario',
    '/home/santos',
    '/home/santos/:slug',
    '/home/novenas',
    '/home/novenas/:id',
    '/home/confissao',
    '/privacidade',
    '/creditos',
  ],
};

export function isTranslated(canonicalPath, locale) {
  if (locale === DEFAULT_LOCALE) return true;
  const [pathname] = splitSuffix(canonicalPath);
  const ready = TRANSLATED[locale] || [];
  return ready.some((pattern) => compile(pattern).re.test(pathname));
}

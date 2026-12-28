/* ============================================================
   Qual idioma mostrar: o endereço manda.
   - Uma página com idioma no endereço (/home/santos, /en/saints...)
     abre no idioma do endereço. Quem chega por um link ou pelo
     Google vê a página que clicou, e o Google vê cada versão como é.
   - Só a página inicial (/) troca sozinha de idioma, para:
     1) a escolha salva no seletor (oratio:idioma);
     2) sem escolha, o idioma do navegador (navigator.languages),
        usado como aproximação da localização (sem geolocalização
        nem serviço de IP).
   - Abrir um endereço em outro idioma não muda a escolha salva:
     só o seletor de idioma muda (setLocale, em index.jsx).
   - Robôs de busca e prévias de links nunca são trocados.
   ============================================================ */

import { DEFAULT_LOCALE, LOCALE_IDS, isLocale } from './locales.js';
import { localeFromPath, switchPath } from './routes.js';

export const LOCALE_STORAGE_KEY = 'oratio:idioma';

// Idioma do navegador fora da lista (espanhol, francês...): o inglês é o mais próximo de "internacional".
const FOREIGN_FALLBACK = 'en';

export function readSavedLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null; // armazenamento indisponível (modo privado, bloqueio de cookies)
  }
}

export function saveLocale(locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // sem armazenamento: a escolha vale só nesta visita
  }
}

/** Primeiro idioma do navegador que o site tem; sem nenhum, o inglês. */
export function browserLocale(languages = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : []) {
  const list = (languages || []).filter(Boolean).map((l) => String(l).toLowerCase());
  if (list.length === 0) return DEFAULT_LOCALE;
  for (const lang of list) {
    const base = lang.split('-')[0];
    if (LOCALE_IDS.includes(base)) return base;
  }
  return FOREIGN_FALLBACK;
}

const BOT_RE = /bot|crawl|spider|slurp|googleother|google-inspectiontool|bingpreview|lighthouse|facebookexternalhit|whatsapp|telegram|discord|preview|headless/i;

export function isBot(userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '') {
  return BOT_RE.test(userAgent || '');
}

/** Idioma que a pessoa quer ver: o salvo ou, sem escolha, o do navegador. */
export function preferredLocale() {
  return readSavedLocale() ?? browserLocale();
}

/**
 * Roda antes do React montar: na página inicial (/), se o idioma preferido não é o português,
 * troca para a inicial desse idioma (sem recarregar e sem piscar). Nas outras páginas, nada.
 */
export function applyPreferredLocale() {
  if (typeof window === 'undefined' || isBot()) return;
  const { pathname, search, hash } = window.location;
  if (pathname !== '/') return; // o endereço manda: só a inicial sem idioma troca sozinha
  const current = localeFromPath(pathname);
  const wanted = preferredLocale();
  if (wanted === current) return;
  const target = switchPath(pathname + search + hash, wanted);
  if (target !== pathname + search + hash) window.history.replaceState(window.history.state, '', target);
}

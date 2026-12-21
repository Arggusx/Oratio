/* ============================================================
   Conteúdo longo traduzido (orações, santos, milagres...).
   Fica em src/data/<idioma>/<nome>.js, com os mesmos ids dos
   dados em português, e é baixado só por quem usa o idioma.
   O que não tiver tradução continua em português.
   ============================================================ */

import { use } from 'react';
import { DEFAULT_LOCALE } from './locales.js';
import { loadLocalizedData } from './dataLoader.js';
import { useLocale } from './index.jsx';

export { loadLocalizedData };

/**
 * Módulo de src/data/<idioma>/<nome>.js no idioma atual (ou null em português / sem tradução).
 * Na primeira vez, suspende até o arquivo chegar.
 */
export function useLocalizedData(name) {
  const { locale } = useLocale();
  if (locale === DEFAULT_LOCALE) return null;
  return use(loadLocalizedData(locale, name));
}

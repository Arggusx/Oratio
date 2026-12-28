/* ============================================================
   Idiomas do site. O português é o idioma de origem: os textos
   ficam no próprio código e servem de chave para as traduções.
   Para um idioma novo: acrescente aqui, crie src/locales/<id>/
   e os endereços dele em src/i18n/routes.js.
   ============================================================ */

export const DEFAULT_LOCALE = 'pt';

export const LOCALES = {
  pt: {
    id: 'pt',
    tag: 'pt-BR', // <html lang>, hreflang e Intl
    // hreflang: a mesma página vale para o Brasil e para o português em geral
    // (Portugal, Angola, Moçambique...), que não tem versão própria.
    hreflangs: ['pt-BR', 'pt'],
    ogLocale: 'pt_BR',
    prefix: '', // o português continua sem prefixo (não quebra links nem o ranking)
    label: 'Português',
    short: 'PT',
  },
  en: {
    id: 'en',
    tag: 'en',
    hreflangs: ['en'],
    ogLocale: 'en_US',
    prefix: '/en',
    label: 'English',
    short: 'EN',
  },
};

export const LOCALE_IDS = Object.keys(LOCALES);

export const isLocale = (id) => Object.prototype.hasOwnProperty.call(LOCALES, id);

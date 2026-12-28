// Gera public/sitemap.xml antes de cada build (npm run build chama este script).
// As páginas de santos vêm de src/data/saints.js, então um santo novo entra sozinho.
import { writeFileSync } from 'node:fs';
import { saints } from '../src/data/saints.js';
import { novenas } from '../src/data/novenas.js';
import { trails } from '../src/data/trails.js';
import { canticos, hasPage } from '../src/data/canticos.js';
import { loadEnv } from 'vite';
import { LOCALES, LOCALE_IDS } from '../src/i18n/locales.js';
import { isTranslated, localizePath } from '../src/i18n/routes.js';

// As trilhas (ilhas e quizzes) estão em teste: só entram no sitemap com VITE_JORNADA=true,
// lida como o Vite lê (do .env local ou das variáveis da Vercel).
const env = { ...loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'VITE_'), ...process.env };
const TRILHAS_ATIVAS = env.VITE_JORNADA === 'true';

const SITE_URL = 'https://www.oratiodaily.com';
const today = new Date().toISOString().slice(0, 10);

const pages = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/home/leituras', changefreq: 'daily', priority: '0.9' },
  { path: '/home/ordinario-da-missa', changefreq: 'daily', priority: '0.8' },
  { path: '/home/oracoes', changefreq: 'weekly', priority: '0.9' },
  { path: '/home/misterio', changefreq: 'monthly', priority: '0.8' },
  { path: '/home/calendario', changefreq: 'monthly', priority: '0.8' },
  { path: '/home/santos', changefreq: 'weekly', priority: '0.8' },
  ...saints.map((s) => ({ path: `/home/santos/${s.slug}`, changefreq: 'monthly', priority: '0.7' })),
  { path: '/home/escola-da-fe', changefreq: 'weekly', priority: '0.7' },
  { path: '/home/confissao', changefreq: 'monthly', priority: '0.7' },
  { path: '/home/novenas', changefreq: 'monthly', priority: '0.7' },
  ...novenas.map((n) => ({ path: `/home/novenas/${n.id}`, changefreq: 'yearly', priority: '0.6' })),
  ...(TRILHAS_ATIVAS ? [{ path: '/home/trilhas', changefreq: 'monthly', priority: '0.6' }] : []),
  { path: '/comunidade', changefreq: 'daily', priority: '0.6' },
  ...(TRILHAS_ATIVAS
    ? trails.map((t) => ({ path: `/home/trilhas/${t.id}`, changefreq: 'yearly', priority: '0.5' }))
    : []),
  { path: '/home/canticos', changefreq: 'monthly', priority: '0.6' },
  // Todos os cânticos têm página; a dos protegidos mostra onde encontrar a letra.
  ...canticos.filter(hasPage).map((c) => ({ path: `/home/canticos/${c.id}`, changefreq: 'yearly', priority: '0.5' })),
  { path: '/home/escola-da-fe?secao=missa', changefreq: 'monthly', priority: '0.6' },
  { path: '/home/escola-da-fe?secao=simbolos', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacidade', changefreq: 'yearly', priority: '0.2' },
  { path: '/creditos', changefreq: 'yearly', priority: '0.2' },
];

const escapeXml = (text) => text.replace(/&/g, '&amp;');
const abs = (path) => SITE_URL + path;

// Cada página entra uma vez por idioma em que já está traduzida, com os endereços
// das outras versões (hreflang) para o buscador ligar uma à outra.
const entries = pages.flatMap((p) => {
  const locales = LOCALE_IDS.filter((l) => isTranslated(p.path, l));
  const alternates =
    locales.length > 1
      ? [
          ...locales.flatMap((l) => LOCALES[l].hreflangs.map((hreflang) => ({ hreflang, href: abs(localizePath(p.path, l)) }))),
          { hreflang: 'x-default', href: abs(p.path) },
        ]
      : [];
  return locales.map((l) => ({ ...p, loc: abs(localizePath(p.path, l)), alternates }));
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (p) => `  <url>
    <loc>${escapeXml(p.loc)}</loc>
${p.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${escapeXml(a.href)}" />
`).join('')}    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml gerado com ${entries.length} endereços (${pages.length} páginas).`);

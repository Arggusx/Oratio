// Gera public/sitemap.xml antes de cada build (npm run build chama este script).
// As páginas de santos vêm de src/data/saints.js, então um santo novo entra sozinho.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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

/*
 * <lastmod>: a data em que a página mudou de verdade, e não a do build (o Google
 * ignora o lastmod de sites em que ele muda sempre).
 * - Páginas que mudam todo dia (leituras, Missa do dia, inicial): a data de hoje.
 * - As outras: a data do último commit dos arquivos de que a página é feita.
 *   Sem o histórico do git (build sem .git), a página sai sem lastmod.
 */
const DAILY = 'daily';
const gitDates = new Map();
function lastCommitDate(file) {
  if (!gitDates.has(file)) {
    let date = '';
    try {
      date = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      // sem git: fica sem data
    }
    gitDates.set(file, date);
  }
  return gitDates.get(file);
}
function lastmodOf(src) {
  if (src === DAILY) return today;
  const dates = (src ?? []).map(lastCommitDate).filter(Boolean).sort();
  return dates.at(-1) ?? null;
}

// Arquivos de cada página (o da página e os dados que ela mostra), para o lastmod.
const PAGE = (name) => `src/pages/${name}.jsx`;
const DATA = (name) => [`src/data/${name}.js`, `src/data/en/${name}.js`];

const pages = [
  { path: '/', changefreq: 'daily', priority: '1.0', src: DAILY },
  { path: '/home/leituras', changefreq: 'daily', priority: '0.9', src: DAILY },
  { path: '/home/ordinario-da-missa', changefreq: 'daily', priority: '0.8', src: DAILY },
  { path: '/home/oracoes', changefreq: 'weekly', priority: '0.9', src: [PAGE('Oracoes'), ...DATA('prayers'), ...DATA('rosaryData')] },
  { path: '/home/misterio', changefreq: 'monthly', priority: '0.8', src: [PAGE('Misterios'), ...DATA('mysteries')] },
  { path: '/home/calendario', changefreq: 'monthly', priority: '0.8', src: [PAGE('Calendario'), 'src/utils/liturgicalCalendar.js'] },
  { path: '/home/santos', changefreq: 'weekly', priority: '0.8', src: [PAGE('Santos'), ...DATA('saints')] },
  ...saints.map((s) => ({ path: `/home/santos/${s.slug}`, changefreq: 'monthly', priority: '0.7', src: [PAGE('Santo'), ...DATA('saints'), ...DATA('prayers')] })),
  { path: '/home/escola-da-fe', changefreq: 'weekly', priority: '0.7', src: [PAGE('EscolaDaFe'), ...DATA('symbols'), ...DATA('eucharisticMiracles')] },
  { path: '/home/confissao', changefreq: 'monthly', priority: '0.7', src: [PAGE('Confissao'), 'src/data/examination.js'] },
  { path: '/home/novenas', changefreq: 'monthly', priority: '0.7', src: [PAGE('Novenas'), ...DATA('novenas')] },
  ...novenas.map((n) => ({ path: `/home/novenas/${n.id}`, changefreq: 'yearly', priority: '0.6', src: [PAGE('Novenas'), ...DATA('novenas')] })),
  ...(TRILHAS_ATIVAS ? [{ path: '/home/trilhas', changefreq: 'monthly', priority: '0.6', src: [PAGE('Trilhas'), 'src/data/trails.js'] }] : []),
  { path: '/comunidade', changefreq: 'daily', priority: '0.6', src: DAILY },
  ...(TRILHAS_ATIVAS
    ? trails.map((t) => ({ path: `/home/trilhas/${t.id}`, changefreq: 'yearly', priority: '0.5', src: [PAGE('Trilhas'), 'src/data/trails.js'] }))
    : []),
  { path: '/home/canticos', changefreq: 'monthly', priority: '0.6', src: [PAGE('Canticos'), 'src/data/canticos.js'] },
  // Todos os cânticos têm página; a dos protegidos mostra onde encontrar a letra.
  ...canticos.filter(hasPage).map((c) => ({ path: `/home/canticos/${c.id}`, changefreq: 'yearly', priority: '0.5', src: [PAGE('Cantico'), 'src/data/canticos.js'] })),
  // As seções (?secao=...) não entram: são a mesma página, com o mesmo canonical,
  // e o Google trata endereço com query como duplicado.
  { path: '/privacidade', changefreq: 'yearly', priority: '0.2', src: [PAGE('Privacidade')] },
  { path: '/creditos', changefreq: 'yearly', priority: '0.2', src: [PAGE('Creditos'), 'src/data/imageCredits.js'] },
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
  const lastmod = lastmodOf(p.src);
  return locales.map((l) => ({ ...p, loc: abs(localizePath(p.path, l)), alternates, lastmod }));
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (p) => `  <url>
    <loc>${escapeXml(p.loc)}</loc>
${p.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${escapeXml(a.href)}" />
`).join('')}${p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>
` : ''}    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml gerado com ${entries.length} endereços (${pages.length} páginas).`);

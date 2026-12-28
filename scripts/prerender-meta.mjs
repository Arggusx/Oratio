// Roda depois do build (npm run build chama este script).
// Para cada rota do sitemap, copia dist/index.html para dist/<rota>/index.html
// trocando título, descrição, Open Graph e canonical pelos da página.
// Assim, quem não roda JavaScript (prévia do WhatsApp, redes sociais e alguns
// buscadores) vê os dados certos de cada página. Nas páginas de conteúdo fixo
// (santos, novenas, cânticos, mistérios) o <div id="root"> também já traz o texto
// principal (src/seo/pageContent.js), que o React troca pela página ao montar. O SPA continua o mesmo: o
// React assume a página normalmente depois que o JavaScript carrega.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const dist = new URL('../dist/', import.meta.url);

// O usePageMeta.js usa imports sem extensão (estilo Vite), então carregamos pelo próprio Vite.
const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('..', import.meta.url)),
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { metaFor, alternatesFor, absoluteUrl } = await vite.ssrLoadModule('/src/utils/usePageMeta.js');
  const { loadNamespace } = await vite.ssrLoadModule('/src/i18n/translate.js');
  const { toCanonical } = await vite.ssrLoadModule('/src/i18n/routes.js');
  const { LOCALES, LOCALE_IDS } = await vite.ssrLoadModule('/src/i18n/locales.js');
  const { loadLocalizedData } = await vite.ssrLoadModule('/src/i18n/dataLoader.js');
  const { translate } = await vite.ssrLoadModule('/src/i18n/translate.js');
  const { contentFor, breadcrumbsFor } = await vite.ssrLoadModule('/src/seo/pageContent.js');
  const { localizePath } = await vite.ssrLoadModule('/src/i18n/routes.js');
  // Textos de título e descrição, os da página e o conteúdo traduzido de cada idioma.
  const localized = {};
  const contexts = {};
  for (const locale of LOCALE_IDS) {
    for (const ns of ['meta', 'common', 'saints']) await loadNamespace(locale, ns);
    const [saints, novenas, prayers, mysteries] = await Promise.all(
      ['saints', 'novenas', 'prayers', 'mysteries'].map((name) => loadLocalizedData(locale, name)),
    );
    localized[locale] = { saints: saints?.saints, novenas: novenas?.novenas };
    contexts[locale] = {
      t: (ns, text, vars) => translate(locale, ns, text, vars),
      saints: saints?.saints,
      novenas: novenas?.novenas,
      prayers: prayers?.prayers,
      mysteries: mysteries?.mysteries,
    };
  }

  const template = readFileSync(new URL('index.html', dist), 'utf8');
  const sitemap = readFileSync(new URL('sitemap.xml', dist), 'utf8');

  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1].replace(/&amp;/g, '&')))
    .filter((u) => !u.search) // ?secao=... é a mesma página, já gerada sem a query
    .map((u) => u.pathname)
    .filter((p) => p !== '/'); // a página inicial já é o próprio dist/index.html

  const escapeAttr = (text) =>
    String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escapeText = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Troca o atributo de uma tag do <head>; se a tag não existir, o build falha
  // (melhor descobrir aqui do que publicar páginas com os dados da inicial).
  function replaceTag(html, pattern, attr, value) {
    let found = false;
    const out = html.replace(pattern, (tag) => {
      found = true;
      return tag.replace(new RegExp(`${attr}="[^"]*"`), `${attr}="${escapeAttr(value)}"`);
    });
    if (!found) throw new Error(`Tag não encontrada no dist/index.html: ${pattern}`);
    return out;
  }

  // Texto principal da página em HTML simples (títulos e parágrafos), dentro do #root.
  const paragraph = (text) => `<p>${escapeText(text).replace(/\n/g, '<br />')}</p>`;
  function bodyHtml(content, crumbs, locale) {
    const parts = [];
    if (crumbs) {
      const items = crumbs.map((c, i) =>
        i === crumbs.length - 1
          ? `<li><span aria-current="page">${escapeText(c.name)}</span></li>`
          : `<li><a href="${escapeAttr(localizePath(c.path, locale))}">${escapeText(c.name)}</a> ›</li>`,
      );
      parts.push(`<nav class="breadcrumb"><ol>${items.join('')}</ol></nav>`);
    }
    parts.push(`<h1 class="section-title">${escapeText(content.h1)}</h1>`);
    if (content.lead) parts.push(`<p class="lead">${escapeText(content.lead)}</p>`);
    for (const section of content.sections) {
      const inner = [section.h2 ? `<h2>${escapeText(section.h2)}</h2>` : '', ...section.paragraphs.map(paragraph)].join('');
      parts.push(`<section>${inner}</section>`);
    }
    return `<main class="page prerender-content">${parts.join('\n')}</main>`;
  }

  // Caminho até a página como dados estruturados (Google mostra no resultado: Oratio › Santos › ...).
  function breadcrumbJsonLd(crumbs, locale) {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: absoluteUrl(localizePath(c.path, locale)),
      })),
    };
    // "<" escapado: o texto não pode fechar a tag <script>.
    return `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
  }

  // <link rel="alternate" hreflang> das versões em outros idiomas.
  const hreflangTags = (canonical) =>
    alternatesFor(canonical)
      .map(({ hreflang, href }) => `  <link rel="alternate" hreflang="${hreflang}" href="${escapeAttr(href)}" />\n`)
      .join('');

  const seen = new Set();
  let withText = 0;
  for (const path of paths) {
    if (seen.has(path)) continue;
    seen.add(path);

    const { locale, path: canonical } = toCanonical(path);
    const { title, description, noindex } = metaFor(canonical, locale, localized[locale]);
    const url = absoluteUrl(path);

    let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escapeText(title)}</title>`);
    html = html.replace(/<html lang="[^"]*"/, `<html lang="${LOCALES[locale].tag}"`);
    html = replaceTag(html, /<meta property="og:locale"[^>]*>/, 'content', LOCALES[locale].ogLocale);
    html = replaceTag(html, /<meta name="description"[^>]*>/, 'content', description);
    html = replaceTag(html, /<meta property="og:title"[^>]*>/, 'content', title);
    html = replaceTag(html, /<meta property="og:description"[^>]*>/, 'content', description);
    html = replaceTag(html, /<meta property="og:url"[^>]*>/, 'content', url);
    html = replaceTag(html, /<link rel="canonical"[^>]*>/, 'href', url);
    if (noindex) html = html.replace('</head>', '  <meta name="robots" content="noindex" />\n</head>');
    else html = html.replace('</head>', `${hreflangTags(canonical)}</head>`);

    const content = noindex ? null : contentFor(canonical, locale, contexts[locale]);
    const crumbs = noindex ? null : breadcrumbsFor(canonical, locale, contexts[locale]);
    if (crumbs) html = html.replace('</head>', `${breadcrumbJsonLd(crumbs, locale)}</head>`);
    if (content) {
      if (!html.includes('<div id="root"></div>')) throw new Error('<div id="root"></div> não encontrado no dist/index.html');
      html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml(content, crumbs, locale)}</div>`);
      withText += 1;
    }

    const dir = new URL(`.${path}/`, dist);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL('index.html', dir), html);
  }

  console.log(`HTML com título e descrição próprios gerado para ${seen.size} páginas (${withText} com o texto principal).`);
} finally {
  await vite.close();
}

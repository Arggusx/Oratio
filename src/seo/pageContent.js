/* ============================================================
   Texto principal e caminho (breadcrumb) das páginas de conteúdo
   fixo, sem React: usado pelo pré-render (scripts/prerender-meta.mjs)
   para pôr no HTML o que a página mostra (oração, história, letra),
   antes do JavaScript carregar. Quem não roda JavaScript, e o
   Google na primeira leitura, já encontra o texto.
   O React substitui esse conteúdo pela página de verdade ao montar.

   ctx (montado pelo pré-render para cada idioma):
     t(ns, texto, vars) → tradução (o português é a chave)
     saints, novenas, prayers, mysteries → conteúdo traduzido (null no português)
   ============================================================ */

import { saints as ptSaints, formatFeast } from '../data/saints.js';
import { getNovena } from '../data/novenas.js';
import { prayers as ptPrayers } from '../data/prayers.js';
import { mysteriesData } from '../data/mysteries.js';
import { getCantico, hasLyrics } from '../data/canticos.js';
import { DEFAULT_LOCALE, LOCALES } from '../i18n/locales.js';

const split = (text) => String(text ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

function localSaint(slug, ctx) {
  const pt = ptSaints.find((s) => s.slug === slug);
  return pt && { ...pt, ...(ctx.saints?.[slug] ?? {}) };
}

/**
 * Caminho até a página, para o BreadcrumbList: [{ name, path }] com caminhos canônicos
 * (em português; o pré-render troca pelo endereço do idioma). null: página sem caminho.
 */
export function breadcrumbsFor(path, locale, ctx) {
  const t = (text) => ctx.t('common', text);
  const home = { name: t('Início'), path: '/' };
  const saints = { name: t('Santos'), path: '/home/santos' };
  const novenas = { name: t('Novenas'), path: '/home/novenas' };
  const hymns = { name: t('Cânticos'), path: '/home/canticos' };

  if (path === '/home/santos') return [home, saints];
  if (path === '/home/novenas') return [home, novenas];
  if (path === '/home/canticos') return [home, hymns];
  if (path === '/home/misterio') return [home, { name: t('Mistérios do terço'), path }];

  let m = path.match(/^\/home\/santos\/([^/]+)$/);
  if (m) {
    const saint = localSaint(m[1], ctx);
    return saint ? [home, saints, { name: saint.name, path }] : null;
  }
  m = path.match(/^\/home\/novenas\/([^/]+)$/);
  if (m) {
    const pt = getNovena(m[1]);
    const novena = pt && { ...pt, ...(ctx.novenas?.[pt.id] ?? {}) };
    return novena ? [home, novenas, { name: novena.title, path }] : null;
  }
  m = path.match(/^\/home\/canticos\/([^/]+)$/);
  if (m) {
    const cantico = getCantico(m[1]);
    return cantico ? [home, hymns, { name: cantico.title, path }] : null;
  }
  return null;
}

/**
 * Texto principal da página: { h1, lead?, sections: [{ h2?, paragraphs }] }.
 * null: página sem texto fixo (leituras e calendário mudam todo dia; ficam só com o <head>).
 */
export function contentFor(path, locale, ctx) {
  const isPt = locale === DEFAULT_LOCALE;

  let m = path.match(/^\/home\/santos\/([^/]+)$/);
  if (m) {
    const saint = localSaint(m[1], ctx);
    if (!saint) return null;
    const t = (text, vars) => ctx.t('saints', text, vars);
    // As orações do santo: no português, todas; nos outros idiomas, só as já traduzidas.
    const own = ptPrayers
      .filter((p) => p.saint === saint.slug)
      .sort((a, b) => Number(Boolean(b.main)) - Number(Boolean(a.main)))
      .map((p) => (isPt ? p : ctx.prayers?.[p.id] && { ...p, ...ctx.prayers[p.id] }))
      .filter(Boolean);
    const prayers = own.length
      ? own
      : [
          {
            title: t('Oração a {nome}', { nome: saint.name }),
            text: t('{nome}, que seguistes Jesus com fidelidade e hoje contemplais a face de Deus, intercedei por mim. Apresentai ao Senhor o meu pedido [faça aqui o seu pedido] e alcançai-me a graça de viver o Evangelho com o mesmo amor com que vós o vivestes. Amém.\n\n{nome}, rogai por nós.', { nome: saint.name }),
          },
        ];
    return {
      h1: saint.name,
      lead: `${saint.title}. ${t('Festa: {data}', { data: formatFeast(saint.feast, LOCALES[locale].tag) })}`,
      sections: [
        { paragraphs: [saint.bio] },
        ...(saint.sections ?? []).map((s) => ({ h2: s.title, paragraphs: s.paragraphs })),
        { h2: t('Padroeiro(a) de'), paragraphs: [saint.patronOf.join(' · ')] },
        ...prayers.map((p) => ({ h2: p.title, paragraphs: split(p.text) })),
      ],
    };
  }

  m = path.match(/^\/home\/novenas\/([^/]+)$/);
  if (m) {
    const pt = getNovena(m[1]);
    if (!pt) return null;
    const novena = { ...pt, ...(ctx.novenas?.[pt.id] ?? {}) };
    return {
      h1: novena.title,
      lead: novena.when,
      sections: [
        { paragraphs: [novena.intro] },
        ...novena.days.map(([title, text], i) => ({ h2: `${i + 1}. ${title}`, paragraphs: [text] })),
        // A oração da novena só existe em português: nos outros idiomas fica de fora daqui.
        ...(isPt ? [{ h2: 'Oração', paragraphs: split(novena.prayer) }] : []),
      ],
    };
  }

  m = path.match(/^\/home\/canticos\/([^/]+)$/);
  if (m && isPt) {
    const cantico = getCantico(m[1]);
    if (!cantico) return null;
    const lyrics = hasLyrics(cantico)
      ? [
          { h2: 'Letra', paragraphs: cantico.lyrics },
          ...(cantico.translation ? [{ h2: 'Tradução', paragraphs: cantico.translation }] : []),
        ]
      : [];
    return {
      h1: cantico.title,
      lead: [cantico.subtitle, cantico.author].filter(Boolean).join(' · '),
      sections: [...(cantico.about ? [{ paragraphs: [cantico.about] }] : []), ...lyrics, ...(cantico.source ? [{ h2: 'Fonte', paragraphs: [cantico.source] }] : [])],
    };
  }

  if (path === '/home/misterio') {
    const t = (text) => ctx.t('meta', text);
    return {
      h1: t('Mistério do terço de hoje e de cada dia'),
      sections: Object.entries(mysteriesData).map(([key, pt]) => {
        const group = { ...pt, ...(ctx.mysteries?.[key] ?? {}) };
        const when = [group.day, group.extraDay].filter(Boolean).join(', ');
        return { h2: `${group.title} (${when})`, paragraphs: group.mysteries.map((x) => `${x.name}. ${x.text}`) };
      }),
    };
  }

  return null;
}

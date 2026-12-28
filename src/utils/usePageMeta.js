import { useEffect } from 'react';
import { getSaint } from '../data/saints';
import { getNovena } from '../data/novenas';
import { getTrail } from '../data/trails';
import { getCantico, hasLyrics, hasPage } from '../data/canticos';
import { JORNADA_ATIVA } from './features';
import { loadNamespace, translate } from '../i18n/translate.js';
import { loadLocalizedData } from '../i18n/dataLoader.js';
import { DEFAULT_LOCALE, LOCALES, LOCALE_IDS } from '../i18n/locales';
import { isTranslated, localizePath, toCanonical } from '../i18n/routes';

export const SITE_URL = 'https://www.oratiodaily.com';

const BRAND = ' | Oratio Daily';
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;

/** Título no padrão "Assunto principal | Oratio Daily", com até 60 caracteres. */
export function pageTitle(subject, fallback) {
  const full = subject + BRAND;
  if (full.length <= TITLE_MAX || !fallback) return full;
  return fallback + BRAND;
}

const DESCRIPTION_MIN = 130;

/**
 * Descrição entre 130 e 155 caracteres: se ficar curta, ganha a frase extra (quando couber);
 * se ficar longa, é cortada no fim de uma palavra.
 */
export function clampDescription(text, extra = '') {
  let clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length < DESCRIPTION_MIN && extra && clean.length + extra.length + 1 <= DESCRIPTION_MAX) {
    clean = `${clean} ${extra}`;
  }
  if (clean.length <= DESCRIPTION_MAX) return clean;
  const cut = clean.slice(0, DESCRIPTION_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.—-]+$/, '')}…`;
}

const QUIZ_DESCRIPTION =
  'Teste o que você sabe sobre a fé católica: perguntas com cinco alternativas, a explicação de cada resposta e níveis do fácil ao desafio final.';

// Cada página tem um assunto principal, que abre o título e aparece na descrição.
// Títulos: até 60 caracteres, palavra-chave no início e a marca no fim.
// Descrições: de 130 a 155 caracteres, com um convite para o clique.
const DEFAULT_META = {
  title: 'Terço, Liturgia Diária e Orações',
  description:
    'Reze o terço com guia passo a passo, leia a liturgia e o Evangelho do dia e aprofunde a fé com santos, novenas e a Escola da Fé. Grátis e sem cadastro.',
};

const NOT_FOUND_META = {
  title: 'Página não encontrada',
  description: 'O endereço pode ter mudado ou sido digitado errado.',
  noindex: true,
};

const PAGE_META = {
  '/': DEFAULT_META,
  '/home/misterio': {
    // Pesquisas mais comuns: "terço do dia", "mistérios de cada dia", "mistério de hoje".
    title: 'Mistério do terço de hoje e de cada dia',
    description:
      'Veja qual mistério do terço rezar hoje e em cada dia da semana (gozosos, luminosos, dolorosos ou gloriosos) e o que contemplar em cada dezena.',
  },
  '/home/leituras': {
    title: 'Liturgia diária e Evangelho do dia',
    description:
      'Leia a liturgia diária completa: primeira leitura, salmo com refrão, segunda leitura, Evangelho do dia e homilia, com as respostas do povo na Missa.',
  },
  '/home/ordinario-da-missa': {
    title: 'Ordinário da Missa de hoje, com respostas',
    description:
      'Acompanhe a Missa de hoje parte por parte, com as respostas do povo em destaque, o Glória, o Credo, o Aleluia e a cor litúrgica de acordo com o dia.',
  },
  '/home/oracoes': {
    title: 'Como rezar o terço passo a passo',
    description:
      'Aprenda a rezar o terço passo a passo, com o rosário nórdico, a Oração de São Bento e orações católicas por intenção e para cada momento do dia.',
  },
  '/home/calendario': {
    title: 'Calendário católico e dias santos',
    description:
      'Consulte os domingos e dias santos de preceito, solenidades, festas de santos e feriados nacionais no calendário litúrgico do Brasil, com busca por nome.',
  },
  '/home/santos': {
    title: 'Santos católicos: história e orações',
    description:
      'Conheça a história, a data da festa e as orações de mais de 40 santos, como São Bento, Santo Antônio, Santa Rita e São Judas Tadeu, e peça a intercessão.',
  },
  '/home/escola-da-fe': {
    title: 'Escola da Fé: dúvidas sobre a fé católica',
    description:
      'Respostas simples para dúvidas sobre a fé católica: o que fazer na Missa, símbolos cristãos, milagres eucarísticos, títulos de Nossa Senhora e santos.',
  },
  '/home/confissao': {
    title: 'Exame de consciência para confissão',
    description:
      'Prepare-se para a confissão com um exame de consciência pelos Dez Mandamentos e preceitos da Igreja, o passo a passo para confessar e o Ato de Contrição.',
  },
  '/home/novenas': {
    title: 'Novenas católicas: nove dias de oração',
    description:
      'Reze novenas ao Espírito Santo, de Natal, a Nossa Senhora Aparecida e a Santo Antônio, com um tema e uma oração para cada um dos nove dias da novena.',
  },
  '/home/trilhas': {
    title: 'Trilhas e quiz católico',
    description:
      'Aprenda sobre a fé de um jeito leve: trilhas sobre a Missa, os sacramentos, Maria e a Bíblia, uma etapa por dia, e quiz católico do fácil ao desafio final.',
  },
  '/home/canticos': {
    title: 'Cânticos da Missa: catálogo por momento',
    description:
      'Cânticos para cada momento da Missa e tempo litúrgico, com a letra e a tradução de hinos como Salve Regina, Adoro te devote, Te Deum e Veni Creator.',
  },
  '/comunidade': {
    title: 'Mural de intenções e pedidos de oração',
    description:
      'Deixe o seu pedido de oração e reze pelos pedidos de outras pessoas. Veja quantos rezaram o terço hoje e as novenas em grupo, sem identificar ninguém.',
  },
  // Com a Jornada desligada (VITE_JORNADA), /jornada é só um aviso de "em breve". Nos dois casos, fora dos buscadores.
  '/jornada': JORNADA_ATIVA
    ? {
        title: 'Jornada: seu caminho de oração',
        description: 'Seu progresso pessoal: dias de oração, novenas, coleção de santos e milagres visitados. Fica só no seu aparelho.',
        noindex: true,
      }
    : {
        title: 'Jornada: em breve',
        description: 'Em breve: um caminho de oração para acompanhar os seus dias.',
        noindex: true,
      },
  '/creditos': {
    title: 'Créditos das imagens e dos cânticos',
    description:
      'Autores, fontes e licenças das imagens de santos e de Nossa Senhora e dos textos dos cânticos usados no Oratio Daily, com links para as obras originais.',
  },
  '/privacidade': {
    title: 'Política de Privacidade',
    description:
      'Saiba quais dados o Oratio Daily trata, por que trata, com quais serviços compartilha e quais são os seus direitos como titular de dados pela LGPD.',
  },
};

/** Título e descrição de uma página estática, no idioma pedido. */
function localizeStatic(meta, tr) {
  return { ...meta, title: pageTitle(tr(meta.title)), description: tr(meta.description) };
}

/**
 * Título, descrição e noindex de um caminho canônico (em português) no idioma pedido.
 * Para o inglês, as traduções vêm de src/locales/en/meta.js (baixe antes com loadNamespace(locale, 'meta')).
 */
export function metaFor(rawPathname, locale = DEFAULT_LOCALE, localized = {}) {
  const tr = (text, vars) => translate(locale, 'meta', text, vars);
  tr.localized = localized;
  // O React Router aceita "/home/leituras/" como "/home/leituras".
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;
  const base = pageMeta(pathname, tr);
  // Páginas ainda sem tradução: existem no idioma, mas ficam fora dos buscadores até ficarem prontas.
  if (!base.noindex && !isTranslated(pathname, locale)) return { ...base, noindex: true };
  return base;
}

function pageMeta(pathname, tr) {
  if (PAGE_META[pathname]) return localizeStatic(PAGE_META[pathname], tr);
  const notFound = () => localizeStatic(NOT_FOUND_META, tr);

  const saintMatch = pathname.match(/^\/home\/santos\/([^/]+)$/);
  if (saintMatch) {
    const ptSaint = getSaint(saintMatch[1]);
    if (!ptSaint) return notFound();
    // Nome e título do santo no idioma, quando o conteúdo traduzido já foi baixado (ver usePageMeta).
    const saint = { ...ptSaint, ...(tr.localized.saints?.[ptSaint.slug] ?? {}) };
    return {
      // Como as pessoas pesquisam: "oração a são bento". Nome comprido: só "Oração a ...".
      title: pageTitle(tr('Oração a {nome}: história e festa', { nome: saint.name }), tr('Oração a {nome}', { nome: saint.name })),
      description: clampDescription(
        tr('Conheça {nome} ({titulo}): a história, a data da festa, do que é padroeiro e a oração para pedir a sua intercessão.', {
          nome: saint.name,
          titulo: saint.title,
        }),
        tr('Reze com o Oratio.'),
      ),
    };
  }

  const canticoMatch = pathname.match(/^\/home\/canticos\/([^/]+)$/);
  if (canticoMatch) {
    const cantico = getCantico(canticoMatch[1]);
    if (!cantico || !hasPage(cantico)) return notFound();
    const about = cantico.subtitle ? `${cantico.title} (${cantico.subtitle})` : cantico.title;
    // Protegido: a página não tem a letra, só o autor e onde encontrá-la.
    if (!hasLyrics(cantico)) {
      return {
        title: pageTitle(tr('{titulo}: onde encontrar a letra', { titulo: cantico.title }), cantico.title),
        description: clampDescription(
          tr('{sobre}, de {autor}: em que momento da Missa se canta, em que tempo do ano e onde encontrar a letra e a partitura.', {
            sobre: about,
            autor: cantico.author,
          }),
          tr('Cante e reze com o Oratio.'),
        ),
      };
    }
    return {
      title: pageTitle(
        cantico.translation ? tr('{titulo}: letra e tradução', { titulo: cantico.title }) : tr('{titulo}: letra', { titulo: cantico.title }),
        cantico.title,
      ),
      description: clampDescription(
        cantico.translation
          ? tr('{sobre}: letra original com tradução, o momento da Missa em que se canta, a origem e a fonte do cântico.', { sobre: about })
          : tr('{sobre}: letra completa, o momento da Missa em que se canta, a origem e a fonte deste cântico.', { sobre: about }),
        tr('Cante e reze com o Oratio.'),
      ),
    };
  }

  if (/^\/home\/misterio\/foco\//.test(pathname)) return localizeStatic(PAGE_META['/home/oracoes'], tr);

  const novenaMatch = pathname.match(/^\/home\/novenas\/([^/]+)$/);
  if (novenaMatch) {
    const ptNovena = getNovena(novenaMatch[1]);
    const novena = ptNovena && { ...ptNovena, ...(tr.localized.novenas?.[ptNovena.id] ?? {}) };
    if (!novena) return notFound();
    return {
      title: pageTitle(novena.title),
      description: clampDescription(`${novena.intro} ${tr('Um tema e uma oração para cada um dos nove dias.')}`),
    };
  }

  if (pathname === '/home/quiz/aleatorio') {
    return { title: pageTitle(tr('Quiz católico: desafio aleatório')), description: tr(QUIZ_DESCRIPTION) };
  }

  const trailQuizMatch = pathname.match(/^\/home\/trilhas\/([^/]+)\/quiz\/(\d)$/);
  if (trailQuizMatch) {
    const trail = getTrail(trailQuizMatch[1]);
    if (!trail) return notFound();
    return {
      title: pageTitle(tr('Quiz: {titulo}', { titulo: trail.title }), tr('Quiz católico')),
      description: tr(QUIZ_DESCRIPTION),
    };
  }

  const trailMatch = pathname.match(/^\/home\/trilhas\/([^/]+)$/);
  if (trailMatch) {
    const trail = getTrail(trailMatch[1]);
    if (!trail) return notFound();
    return {
      title: pageTitle(tr('Trilha: {titulo}', { titulo: trail.title }), trail.title),
      description: clampDescription(
        `${trail.intro} ${tr('Uma etapa por dia, com quiz para fixar o que aprendeu.')}`,
        tr('Comece agora, é grátis.'),
      ),
    };
  }

  // Rota inexistente: o servidor responde 200 (é um SPA), então avisamos os
  // buscadores para não indexar a página de erro.
  return notFound();
}

/**
 * Endereços alternativos de uma página (hreflang): um por idioma em que ela já está
 * traduzida, mais o x-default (português, o idioma de origem).
 */
export function alternatesFor(canonicalPath) {
  const locales = LOCALE_IDS.filter((l) => isTranslated(canonicalPath, l));
  if (locales.length < 2) return [];
  // Um idioma pode ter mais de um código (português: pt-BR e pt), todos para o mesmo endereço.
  const list = locales.flatMap((l) =>
    LOCALES[l].hreflangs.map((hreflang) => ({ hreflang, href: absoluteUrl(localizePath(canonicalPath, l)) })),
  );
  return [...list, { hreflang: 'x-default', href: absoluteUrl(canonicalPath) }];
}

export function absoluteUrl(path) {
  return `${SITE_URL}${path === '/' ? '/' : path}`;
}

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function applyMeta({ title, description, noindex }, url, locale, alternates) {
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:locale"]', 'content', LOCALES[locale].ogLocale);
  setMeta('link[rel="canonical"]', 'href', url);

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  for (const { hreflang, href } of alternates) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = hreflang;
    link.href = href;
    document.head.appendChild(link);
  }

  let robots = document.head.querySelector('meta[name="robots"]');
  if (noindex) {
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex');
  } else if (robots) {
    robots.remove();
  }
}

/** Atualiza título, descrição, Open Graph, URL canônica e hreflang a cada troca de página. */
export default function usePageMeta(pathname) {
  useEffect(() => {
    let alive = true;
    const { locale, path } = toCanonical(pathname);
    const url = absoluteUrl(pathname);
    Promise.all([
      loadNamespace(locale, 'meta'),
      loadLocalizedData(locale, 'saints'),
      loadLocalizedData(locale, 'novenas'),
    ]).then(([, saints, novenas]) => {
      if (!alive) return;
      const meta = metaFor(path, locale, { saints: saints?.saints, novenas: novenas?.novenas });
      applyMeta(meta, url, locale, meta.noindex ? [] : alternatesFor(path));
    });
    return () => {
      alive = false;
    };
  }, [pathname]);
}

/* ============================================================
   Calendário litúrgico (Rito Romano, normas da CNBB) e feriados
   nacionais do Brasil. Tudo é calculado localmente a partir da
   data da Páscoa, sem depender de API.
   ============================================================ */

import { saints } from '../data/saints';
import { msg } from '../i18n/msg.js';

export const EVENT_TYPES = {
  domingo: { label: msg('Domingo de preceito'), color: '#B84A13' },
  santo: { label: msg('Dia santo de guarda'), color: '#73537B' },
  solenidade: { label: msg('Celebração litúrgica'), color: '#C8963E' },
  festaSanto: { label: msg('Festa de santo'), color: '#B95E78' },
  feriado: { label: msg('Feriado nacional'), color: '#5B8060' },
  facultativo: { label: msg('Ponto facultativo'), color: '#8AA8D0' },
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function makeDate(year, month, day) {
  // Meio-dia evita erros de horário de verão ao somar dias.
  return new Date(year, month - 1, day, 12);
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return makeDate(y, m, d);
}

export function startOfDay(date) {
  return makeDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function daysBetween(a, b) {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS);
}

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
export function getEaster(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeDate(year, month, day);
}

/** Primeiro domingo igual ou posterior à data. */
function sundayOnOrAfter(date) {
  return addDays(date, (7 - date.getDay()) % 7);
}

function getKeyDates(year) {
  const easter = getEaster(year);
  const christmas = makeDate(year, 12, 25);
  const advent4 = addDays(christmas, christmas.getDay() === 0 ? -7 : -christmas.getDay());
  const advent1 = addDays(advent4, -21);

  // No Brasil a Epifania é celebrada no domingo entre 2 e 8 de janeiro.
  const epiphany = sundayOnOrAfter(makeDate(year, 1, 2));
  // Se a Epifania cair em 7 ou 8 de janeiro, o Batismo passa para a segunda-feira.
  const baptism = epiphany.getDate() >= 7 ? addDays(epiphany, 1) : addDays(epiphany, 7);

  return {
    easter,
    ashWednesday: addDays(easter, -46),
    palmSunday: addDays(easter, -7),
    holyThursday: addDays(easter, -3),
    goodFriday: addDays(easter, -2),
    holySaturday: addDays(easter, -1),
    divineMercy: addDays(easter, 7),
    ascension: addDays(easter, 42), // Transferida para o domingo no Brasil
    pentecost: addDays(easter, 49),
    trinity: addDays(easter, 56),
    corpusChristi: addDays(easter, 60),
    sacredHeart: addDays(easter, 68),
    advent1,
    christKing: addDays(advent1, -7),
    christmas,
    epiphany,
    baptism,
  };
}

/**
 * Tempo litúrgico de uma data: 'advento' | 'natal' | 'quaresma' | 'triduo' | 'pascoa' | 'comum'.
 */
export function getLiturgicalSeason(date = new Date()) {
  const day = startOfDay(date);
  const year = day.getFullYear();
  const k = getKeyDates(year);

  // Tempo do Natal que começou no ano anterior vai até o Batismo do Senhor.
  if (day <= k.baptism) return 'natal';
  if (day >= k.christmas) return 'natal';
  if (day >= k.advent1) return 'advento';
  if (day >= k.ashWednesday && day < k.holyThursday) return 'quaresma';
  if (day >= k.holyThursday && day < k.easter) return 'triduo';
  if (day >= k.easter && day <= k.pentecost) return 'pascoa';
  return 'comum';
}

/** Na Quaresma (e no Tríduo) não se canta o Aleluia. */
export function isAlleluiaSuppressed(date = new Date()) {
  const season = getLiturgicalSeason(date);
  return season === 'quaresma' || season === 'triduo';
}

/**
 * Mistério do terço indicado para o dia: segue o dia da semana, mas os
 * domingos do Advento são gozosos e os da Quaresma, dolorosos.
 */
export function getTodayMysteryKey(date = new Date()) {
  const weekday = date.getDay();
  if (weekday === 0) {
    const season = getLiturgicalSeason(date);
    if (season === 'advento') return 'gozosos';
    if (season === 'quaresma') return 'dolorosos';
    return 'gloriosos';
  }
  switch (weekday) {
    case 1:
    case 6:
      return 'gozosos';
    case 2:
    case 5:
      return 'dolorosos';
    case 4:
      return 'luminosos';
    default:
      return 'gloriosos';
  }
}

// Nome do domingo como chave de tradução + número (ver localizeEvent).
const SUNDAY_KEYS = {
  advento: msg('{nth} Domingo do Advento'),
  quaresma: msg('{nth} Domingo da Quaresma'),
  pascoa: msg('{nth} Domingo da Páscoa'),
  comum: msg('{nth} Domingo do Tempo Comum'),
};

function sundayLabel(date, k) {
  if (date >= k.advent1 && date < k.christmas) return { key: SUNDAY_KEYS.advento, n: daysBetween(k.advent1, date) / 7 + 1 };
  if (date > k.ashWednesday && date < k.palmSunday) {
    return { key: SUNDAY_KEYS.quaresma, n: Math.ceil(daysBetween(k.ashWednesday, date) / 7) };
  }
  if (date > k.easter && date < k.pentecost) return { key: SUNDAY_KEYS.pascoa, n: daysBetween(k.easter, date) / 7 + 1 };
  if (date > k.baptism && date < k.ashWednesday) {
    const firstSunday = sundayOnOrAfter(addDays(k.baptism, 1));
    return { key: SUNDAY_KEYS.comum, n: daysBetween(firstSunday, date) / 7 + 2 };
  }
  if (date > k.pentecost && date < k.advent1) return { key: SUNDAY_KEYS.comum, n: 34 - daysBetween(date, k.christKing) / 7 };
  return { key: msg('Domingo'), n: null };
}

const EN_SUFFIX = { one: 'st', two: 'nd', few: 'rd', other: 'th' };

/** Número ordinal curto no idioma: 3º, 3rd. */
export function ordinal(n, tag = 'pt-BR') {
  if (!tag.startsWith('en')) return `${n}º`;
  return `${n}${EN_SUFFIX[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;
}

const fill = (key, n) => key.replace('{nth}', ordinal(n));

/**
 * Evento com nome e nota no idioma da página (t de useT, tag do idioma).
 * Festas de santos usam o nome e a nota do santo no idioma (getSaint de useSaints).
 */
export function localizeEvent(e, t, tag, getSaint) {
  if (e.types.includes('festaSanto') && getSaint && e.saints?.length) {
    const saint = getSaint(e.saints[0]);
    if (saint) return { ...e, name: saint.feastName ?? saint.name, note: saint.feastNote };
  }
  return {
    ...e,
    name: e.nameVars ? t(e.nameKey, { nth: ordinal(e.nameVars.n, tag) }) : t(e.name),
    note: e.note && t(e.note),
  };
}

/**
 * Lista todos os dias marcados do ano.
 * Retorna um Map: 'AAAA-MM-DD' -> [{ name, types: [...], note? }]
 */
export function getYearEvents(year) {
  const k = getKeyDates(year);
  const events = new Map();

  // saintSlugs: santos com página no site ligados a este evento.
  const add = (date, name, types, note, saintSlugs = [], extra = {}) => {
    const key = toKey(date);
    const list = events.get(key) ?? [];
    const existing = list.find((e) => e.name === name);
    if (existing) {
      existing.types = [...new Set([...existing.types, ...types])];
      existing.saints = [...new Set([...existing.saints, ...saintSlugs])];
      if (note && !existing.note) existing.note = note;
    } else {
      list.push({ name, types: [...types], note, saints: [...saintSlugs], ...extra });
    }
    events.set(key, list);
  };

  // ── Solenidades e festas móveis ──
  add(k.epiphany, msg('Epifania do Senhor'), ['solenidade'], msg('No Brasil, celebrada no domingo entre 2 e 8 de janeiro.'));
  add(k.baptism, msg('Batismo do Senhor'), ['solenidade'], msg('Encerra o Tempo do Natal.'));
  add(addDays(k.easter, -48), msg('Carnaval'), ['facultativo']);
  add(addDays(k.easter, -47), msg('Carnaval'), ['facultativo']);
  add(k.ashWednesday, msg('Quarta-feira de Cinzas'), ['solenidade', 'facultativo'], msg('Início da Quaresma. Dia de jejum e abstinência. Ponto facultativo até as 14h.'));
  add(k.palmSunday, msg('Domingo de Ramos da Paixão do Senhor'), ['solenidade']);
  add(k.holyThursday, msg('Quinta-feira Santa — Ceia do Senhor'), ['solenidade'], msg('Início do Tríduo Pascal.'));
  add(k.goodFriday, msg('Sexta-feira Santa — Paixão do Senhor'), ['solenidade', 'feriado'], msg('Dia de jejum e abstinência.'));
  add(k.holySaturday, msg('Sábado Santo — Vigília Pascal'), ['solenidade']);
  add(k.easter, msg('Domingo de Páscoa da Ressurreição do Senhor'), ['solenidade']);
  add(k.divineMercy, msg('2º Domingo da Páscoa — Divina Misericórdia'), ['solenidade']);
  add(k.ascension, msg('Ascensão do Senhor'), ['solenidade'], msg('No Brasil, transferida para o domingo.'));
  add(k.pentecost, msg('Domingo de Pentecostes'), ['solenidade'], msg('Encerra o Tempo Pascal.'));
  add(k.trinity, msg('Santíssima Trindade'), ['solenidade']);
  add(k.corpusChristi, msg('Corpus Christi — Santíssimo Corpo e Sangue de Cristo'), ['santo', 'solenidade', 'facultativo']);
  add(k.sacredHeart, msg('Sagrado Coração de Jesus'), ['solenidade']);
  add(k.christKing, msg('Nosso Senhor Jesus Cristo, Rei do Universo'), ['solenidade'], msg('Último domingo do Tempo Comum.'));
  add(k.advent1, msg('1º Domingo do Advento'), ['solenidade'], msg('Início do Ano Litúrgico.'));

  // Sagrada Família: domingo na oitava do Natal ou, se não houver, 30 de dezembro.
  const holyFamilySunday = sundayOnOrAfter(makeDate(year, 12, 26));
  add(
    holyFamilySunday.getFullYear() === year ? holyFamilySunday : makeDate(year, 12, 30),
    msg('Sagrada Família de Jesus, Maria e José'),
    ['solenidade']
  );

  // São José e Anunciação mudam de data quando caem na Semana Santa/Oitava da Páscoa.
  let joseph = makeDate(year, 3, 19);
  if (joseph >= k.palmSunday && joseph <= k.easter) joseph = addDays(k.palmSunday, -1);
  else if (joseph.getDay() === 0) joseph = addDays(joseph, 1);
  add(joseph, msg('São José, Esposo da Virgem Maria'), ['solenidade']);

  let annunciation = makeDate(year, 3, 25);
  if (annunciation >= k.palmSunday && annunciation <= k.divineMercy) annunciation = addDays(k.divineMercy, 1);
  else if (annunciation.getDay() === 0) annunciation = addDays(annunciation, 1);
  add(annunciation, msg('Anunciação do Senhor'), ['solenidade']);

  // ── Datas fixas ──
  add(makeDate(year, 1, 1), msg('Santa Maria, Mãe de Deus'), ['santo', 'solenidade']);
  add(makeDate(year, 1, 1), msg('Confraternização Universal'), ['feriado']);
  add(makeDate(year, 2, 2), msg('Apresentação do Senhor'), ['solenidade']);
  add(makeDate(year, 4, 21), msg('Tiradentes'), ['feriado']);
  add(makeDate(year, 5, 1), msg('Dia do Trabalho'), ['feriado']);
  add(makeDate(year, 5, 1), msg('São José Operário'), ['solenidade']);
  add(makeDate(year, 5, 13), msg('Nossa Senhora de Fátima'), ['solenidade']);
  add(makeDate(year, 6, 24), msg('Natividade de São João Batista'), ['solenidade']);
  add(sundayOnOrAfter(makeDate(year, 6, 29)), msg('São Pedro e São Paulo, Apóstolos'), ['solenidade'], msg('No Brasil, celebrada no domingo seguinte a 29 de junho.'));
  add(makeDate(year, 8, 6), msg('Transfiguração do Senhor'), ['solenidade']);
  add(sundayOnOrAfter(makeDate(year, 8, 15)), msg('Assunção de Nossa Senhora'), ['solenidade'], msg('No Brasil, celebrada no domingo seguinte a 15 de agosto.'));
  add(makeDate(year, 9, 7), msg('Independência do Brasil'), ['feriado']);
  add(makeDate(year, 9, 14), msg('Exaltação da Santa Cruz'), ['solenidade']);
  add(makeDate(year, 10, 7), msg('Nossa Senhora do Rosário'), ['solenidade']);
  add(makeDate(year, 10, 12), msg('Nossa Senhora da Conceição Aparecida'), ['solenidade', 'feriado'], msg('Padroeira do Brasil.'));
  add(sundayOnOrAfter(makeDate(year, 11, 1)), msg('Todos os Santos'), ['solenidade'], msg('No Brasil, celebrada no domingo seguinte a 1º de novembro.'));
  add(makeDate(year, 11, 2), msg('Finados — Comemoração dos Fiéis Defuntos'), ['solenidade', 'feriado']);
  add(makeDate(year, 11, 15), msg('Proclamação da República'), ['feriado']);
  add(makeDate(year, 11, 20), msg('Dia Nacional de Zumbi e da Consciência Negra'), ['feriado']);
  add(makeDate(year, 12, 8), msg('Imaculada Conceição de Nossa Senhora'), ['santo', 'solenidade']);
  add(makeDate(year, 12, 25), msg('Natal do Senhor'), ['santo', 'solenidade', 'feriado']);

  // ── Festas dos santos com página no site ──
  for (const saint of saints) {
    const [month, day] = saint.feast.split('-').map(Number);
    const date = makeDate(year, month, day);
    if (saint.inCalendar) {
      // A data já existe no calendário base: só liga o evento à página do santo.
      const existing = events.get(toKey(date))?.find((e) => e.name.includes(saint.name));
      if (existing) existing.saints = [...new Set([...existing.saints, saint.slug])];
      continue;
    }
    add(date, saint.feastName ?? saint.name, ['festaSanto'], saint.feastNote, [saint.slug]);
  }

  // ── Domingos de preceito ──
  for (let day = sundayOnOrAfter(makeDate(year, 1, 1)); day.getFullYear() === year; day = addDays(day, 7)) {
    const key = toKey(day);
    const list = events.get(key) ?? [];
    const sundaySolemnity = list.find((e) => e.types.includes('solenidade'));
    if (sundaySolemnity) {
      sundaySolemnity.types = ['domingo', ...sundaySolemnity.types];
    } else {
      const { key: nameKey, n } = sundayLabel(day, k);
      add(day, fill(nameKey, n), ['domingo'], undefined, [], n === null ? {} : { nameKey, nameVars: { n } });
    }
  }

  return events;
}

export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function normalizeText(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Ciclo de leituras do ano litúrgico de uma data (que começa no 1º Domingo do Advento):
 * domingos em três anos (A: Mateus, B: Marcos, C: Lucas) e dias de semana em dois (I nos anos ímpares, II nos pares).
 */
export function getLiturgicalCycle(date = new Date()) {
  const day = startOfDay(date);
  const year = day.getFullYear();
  const { advent1 } = getKeyDates(year);
  // O ano litúrgico leva o número do ano civil em que termina.
  const liturgicalYear = day >= advent1 ? year + 1 : year;
  return {
    liturgicalYear,
    sunday: ['C', 'A', 'B'][liturgicalYear % 3],
    weekday: liturgicalYear % 2 === 0 ? 'II' : 'I',
    start: getKeyDates(liturgicalYear - 1).advent1,
    nextStart: getKeyDates(liturgicalYear).advent1,
  };
}

/**
 * Dia com decoração própria no site, além da do tempo litúrgico:
 * 'natal-dia' | 'cinzas' | 'sexta-santa' | 'pascoa-dia' | 'corpus-christi' | 'aparecida' | 'todos-os-santos' | null.
 */
export function getFeastTheme(date = new Date()) {
  const start = startOfDay(date);
  const day = start.getTime();
  const year = start.getFullYear();
  const k = getKeyDates(year);
  const feasts = [
    [k.christmas, 'natal-dia'],
    [k.ashWednesday, 'cinzas'],
    [k.goodFriday, 'sexta-santa'],
    [k.easter, 'pascoa-dia'],
    [k.corpusChristi, 'corpus-christi'],
    [makeDate(year, 10, 12), 'aparecida'],
    // No Brasil, Todos os Santos é celebrado no domingo seguinte a 1º de novembro.
    [sundayOnOrAfter(makeDate(year, 11, 1)), 'todos-os-santos'],
  ];
  return feasts.find(([d]) => d.getTime() === day)?.[1] ?? null;
}

/**
 * Tema visual do site para uma data: o tempo litúrgico, com Pentecostes destacado no seu domingo,
 * e o dia especial (feast), quando houver. adventWeek (1 a 4) diz quantas velas da coroa estão acesas.
 */
export function getSeasonTheme(date = new Date()) {
  const day = startOfDay(date);
  const k = getKeyDates(day.getFullYear());
  const season = getLiturgicalSeason(day);
  const feast = getFeastTheme(day);
  if (day.getTime() === k.pentecost.getTime()) return { theme: 'pentecostes', adventWeek: 0, feast };
  const adventWeek = season === 'advento' ? Math.min(4, Math.floor((day - k.advent1) / (7 * 86400000)) + 1) : 0;
  return { theme: season, adventWeek, feast };
}

/** Dias até o Domingo de Páscoa (para a contagem da Quaresma). */
export function daysUntilEaster(date = new Date()) {
  return daysBetween(date, getEaster(startOfDay(date).getFullYear()));
}

export const SEASON_THEMES = ['advento', 'natal', 'quaresma', 'triduo', 'pascoa', 'pentecostes', 'comum'];

/** Para pré-visualizar um dia especial: o tempo litúrgico em que ele cai. */
export const FEAST_THEMES = {
  'natal-dia': 'natal',
  cinzas: 'quaresma',
  'sexta-santa': 'triduo',
  'pascoa-dia': 'pascoa',
  'corpus-christi': 'comum',
  aparecida: 'comum',
  'todos-os-santos': 'comum',
};

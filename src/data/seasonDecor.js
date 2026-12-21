/* ============================================================
   Textos da decoração de cada tempo litúrgico e dos dias especiais:
   nome e frase da faixa da página inicial, etiqueta do topo e o
   item extra do "Para hoje". O tempo e o dia vêm de useSeasonTheme.
   ============================================================ */

import { msg } from '../i18n/msg.js';

/** Tempos: nome longo, nome curto (etiqueta no celular), cor dos paramentos e frase. */
export const SEASON_INFO = {
  advento: { label: msg('Tempo do Advento'), short: msg('Advento'), color: 'roxo', note: msg('Preparamos o coração para a vinda do Senhor.') },
  natal: { label: msg('Tempo do Natal'), short: msg('Natal'), color: 'branco', note: msg('O Verbo se fez carne e habitou entre nós.') },
  quaresma: { label: msg('Tempo da Quaresma'), short: msg('Quaresma'), color: 'roxo', note: msg('Quarenta dias de oração, jejum e caridade.') },
  triduo: { label: msg('Tríduo Pascal'), short: msg('Tríduo'), color: 'vermelho', note: msg('Paixão, morte e ressurreição do Senhor.') },
  pascoa: { label: msg('Tempo Pascal'), short: msg('Páscoa'), color: 'branco', note: msg('Cristo ressuscitou! Aleluia!') },
  pentecostes: { label: msg('Domingo de Pentecostes'), short: msg('Pentecostes'), color: 'vermelho', note: msg('Vinde, Espírito Santo!') },
  comum: { label: msg('Tempo Comum'), short: msg('Comum'), color: 'verde', note: '' },
};

/**
 * Dias especiais. Os que caem num tempo forte (Natal, Cinzas, Sexta-feira Santa, Páscoa)
 * usam a decoração do tempo e só mudam os textos; os outros têm decoração própria.
 */
export const FEAST_INFO = {
  'natal-dia': { label: msg('Natal do Senhor'), short: msg('Natal'), color: 'branco', note: msg('Hoje nasceu para nós o Salvador.') },
  cinzas: { label: msg('Quarta-feira de Cinzas'), short: msg('Cinzas'), color: 'roxo', note: msg('Lembra-te de que és pó, e ao pó voltarás.') },
  'sexta-santa': { label: msg('Sexta-feira da Paixão'), short: msg('Sexta Santa'), color: 'vermelho', note: msg('Dia de jejum e silêncio. Hoje não há Missa.') },
  'pascoa-dia': { label: msg('Domingo da Ressurreição'), short: msg('Páscoa'), color: 'branco', note: msg('Cristo ressuscitou! Aleluia!') },
  'corpus-christi': { label: msg('Corpus Christi'), short: msg('Corpus Christi'), color: 'branco', note: msg('Eu sou o pão vivo descido do céu.') },
  aparecida: { label: msg('Nossa Senhora Aparecida'), short: msg('Aparecida'), color: 'azul', note: msg('Rainha e Padroeira do Brasil, rogai por nós.') },
  'todos-os-santos': { label: msg('Todos os Santos'), short: msg('Todos os Santos'), color: 'branco', note: msg('Bem-aventurados os puros de coração, porque verão a Deus.') },
};

const same = (text) => text;
const translated = (info, t) => ({ ...info, label: t(info.label), short: t(info.short), note: info.note ? t(info.note) : '' });

/** Nome, nome curto, cor e frase do dia: o dia especial tem prioridade sobre o tempo. `t` traduz (useT()). */
export function seasonDisplay({ theme, feast }, t = same) {
  const season = translated(SEASON_INFO[theme] ?? SEASON_INFO.comum, t);
  const day = feast ? translated(FEAST_INFO[feast], t) : null;
  if (!day) return season;
  // Num tempo forte, o nome do tempo vem antes: "Tempo Pascal · Domingo da Ressurreição".
  const inStrongSeason = theme !== 'comum';
  return {
    label: inStrongSeason ? `${season.label} · ${day.label}` : day.label,
    chipLabel: day.label,
    short: day.short,
    color: day.color,
    note: day.note,
  };
}

/** Item a mais no "Para hoje" da página inicial, conforme o dia ou o tempo. */
const TODAY_BY_FEAST = {
  cinzas: { title: msg('Jejum e abstinência'), hint: msg('Quarta-feira de Cinzas · início da Quaresma'), to: '/home/calendario' },
  'sexta-santa': { title: msg('Celebração da Paixão'), hint: msg('Hoje não há Missa · jejum e abstinência'), to: '/home/calendario' },
  'corpus-christi': { title: msg('Corpus Christi'), hint: msg('Dia santo de guarda · procissão do Santíssimo'), to: '/home/calendario' },
  aparecida: { title: msg('Oração a Nossa Senhora Aparecida'), hint: msg('Padroeira do Brasil'), to: '/home/oracoes?secao=oracoes' },
  'todos-os-santos': { title: msg('Todos os Santos'), hint: msg('Conheça a vida dos santos'), to: '/home/santos' },
};

const TODAY_BY_SEASON = {
  natal: { title: msg('Cânticos do Natal'), hint: msg('Para rezar e cantar em família'), to: '/home/canticos' },
  quaresma: { title: msg('Tempo da Quaresma'), hint: msg('Oração, jejum e caridade'), to: '/home/calendario' },
  triduo: { title: msg('Tríduo Pascal'), hint: msg('As celebrações da Semana Santa'), to: '/home/calendario' },
  pascoa: { title: msg('Regina Caeli'), hint: msg('No lugar do Ângelus, até Pentecostes'), to: '/home/oracoes?secao=oracoes' },
  pentecostes: { title: msg('Oração ao Espírito Santo'), hint: msg('Vinde, Espírito Santo!'), to: '/home/oracoes?secao=oracoes' },
};

export function seasonTodayItem({ theme, feast }) {
  return (feast && TODAY_BY_FEAST[feast]) || TODAY_BY_SEASON[theme] || null;
}

/* ============================================================
   Conteúdo do terço e das orações no idioma atual.
   Em português, devolve os dados de src/data como estão. Nos outros
   idiomas, junta por id o que existir em src/data/<idioma>/ e mantém
   em português o que não tiver tradução (as orações sem versão
   tradicional ganham ptOnly: true, para a página avisar).
   ============================================================ */

import { useMemo } from 'react';
import { useLocalizedData } from './data.js';
import * as rosaryPt from '../data/rosaryData';
import { mysteriesData } from '../data/mysteries';
import { prayers as prayersPt } from '../data/prayers';
import { buildOffering as buildOfferingPt, rosaryIntentions } from '../data/rosaryIntentions';
import { saints as saintsPt } from '../data/saints';
import { symbols as symbolsPt } from '../data/symbols';
import { hierarchy as hierarchyPt } from '../data/hierarchy';
import { marianTitles as marianPt } from '../data/marianTitles';
import { novenas as novenasPt } from '../data/novenas';
import { eucharisticMiracles as miraclesPt } from '../data/eucharisticMiracles';

const mergeById = (list, over) => (over ? list.map((item) => ({ ...item, ...(over[item.id] ?? {}) })) : list);

function localizeMysteries(over) {
  if (!over) return mysteriesData;
  return Object.fromEntries(
    Object.entries(mysteriesData).map(([key, group]) => {
      const o = over[key];
      if (!o) return [key, group];
      const byId = Object.fromEntries((o.mysteries ?? []).map((m) => [m.id, m]));
      return [key, { ...group, ...o, mysteries: mergeById(group.mysteries, byId) }];
    }),
  );
}

/**
 * Lista de src/data/<nome>.js com o que houver em src/data/<idioma>/<nome>.js,
 * juntando cada item pelo id (o que não tiver tradução fica em português).
 */
function useMergedList(name, list, key = 'id') {
  const over = useLocalizedData(name)?.[name] ?? null;
  return useMemo(() => (over ? list.map((x) => (over[x[key]] ? { ...x, ...over[x[key]] } : x)) : list), [over, list, key]);
}

export const useSymbols = () => useMergedList('symbols', symbolsPt);
export const useHierarchy = () => useMergedList('hierarchy', hierarchyPt);
export const useMarianTitles = () => useMergedList('marianTitles', marianPt);

/**
 * Milagres eucarísticos no idioma atual. countryId guarda o país em português, que serve de id nos filtros;
 * o link aponta para a exposição de Carlo Acutis no idioma, quando ela existe.
 */
export function useMiracles() {
  const mod = useLocalizedData('eucharisticMiracles');
  return useMemo(() => {
    if (!mod) return miraclesPt.map((m) => ({ ...m, countryId: m.country }));
    const { eucharisticMiracles: over, countries = {}, exhibitionPath } = mod;
    return miraclesPt.map((m) => ({
      ...m,
      ...(over[m.id] ?? {}),
      countryId: m.country,
      country: countries[m.country] ?? m.country,
      link: exhibitionPath ? m.link.replace('/pr/Liste/', exhibitionPath) : m.link,
    }));
  }, [mod]);
}

/** Novenas no idioma atual; a oração sem tradução fica em português (prayerPtOnly). */
export function useNovenas() {
  const over = useLocalizedData('novenas')?.novenas ?? null;
  return useMemo(
    () => (over ? novenasPt.map((n) => ({ ...n, ...(over[n.id] ?? {}), prayerPtOnly: !over[n.id]?.prayer })) : novenasPt),
    [over],
  );
}

/** Santos (src/data/saints.js) no idioma atual, com getSaint(slug). */
export function useSaints() {
  const en = useLocalizedData('saints')?.saints ?? null;
  return useMemo(() => {
    const list = en ? saintsPt.map((s) => (en[s.slug] ? { ...s, ...en[s.slug] } : s)) : saintsPt;
    const bySlug = new Map(list.map((s) => [s.slug, s]));
    return { saints: list, getSaint: (slug) => bySlug.get(slug) ?? null };
  }, [en]);
}

/** Orações (src/data/prayers.js) no idioma atual. */
export function usePrayers() {
  const en = useLocalizedData('prayers')?.prayers ?? null;
  return useMemo(
    () => (en ? prayersPt.map((p) => (en[p.id] ? { ...p, ...en[p.id] } : { ...p, ptOnly: true })) : prayersPt),
    [en],
  );
}

/** Terço, mistérios e intenções no idioma atual. */
export function useRosaryContent() {
  const rosary = useLocalizedData('rosaryData');
  const myst = useLocalizedData('mysteries')?.mysteries ?? null;
  const intents = useLocalizedData('rosaryIntentions')?.intentions ?? null;

  return useMemo(() => {
    const R = rosary ?? {};
    const pick = (name) => R[name] ?? rosaryPt[name];
    const mysteriesList = localizeMysteries(myst);
    const intentions = mergeById(rosaryIntentions, intents);
    return {
      SIGN_OF_THE_CROSS: pick('SIGN_OF_THE_CROSS'),
      HOLY_SPIRIT_INVOCATION: pick('HOLY_SPIRIT_INVOCATION'),
      OUR_FATHER: pick('OUR_FATHER'),
      GLORY_BE: pick('GLORY_BE'),
      FATIMA_PRAYER: pick('FATIMA_PRAYER'),
      THANKSGIVING: pick('THANKSGIVING'),
      HAIL_HOLY_QUEEN: pick('HAIL_HOLY_QUEEN'),
      ROSARY_THANKS: pick('ROSARY_THANKS'),
      closingPrayers: mergeById(rosaryPt.closingPrayers, R.closingPrayers),
      traditionalRosaryData: {
        ...rosaryPt.traditionalRosaryData,
        ...R.traditional,
        steps: mergeById(rosaryPt.traditionalRosaryData.steps, R.traditional?.steps),
        mysteriesList,
      },
      nordicRosaryData: { ...rosaryPt.nordicRosaryData, ...R.nordic, mysteriesList },
      mysteriesData: mysteriesList,
      intentions,
      getIntention: (id) => intentions.find((i) => i.id === id) ?? null,
      buildOffering: R.buildOffering ?? buildOfferingPt,
    };
  }, [rosary, myst, intents]);
}

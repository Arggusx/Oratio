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

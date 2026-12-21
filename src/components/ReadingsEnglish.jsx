import { useEffect, useState } from 'react';
import { Church, ExternalLink, Headphones, Music } from 'lucide-react';
import { Link } from '../i18n/router';
import BibleFlip from './anim/BibleFlip';
import RosaryLoader from './anim/RosaryLoader';
import ShareButton from './ShareButton';
import { LITURGICAL_COLORS } from '../utils/liturgyApi';
import { msg, useT } from '../i18n';

/* ============================================================
   Leituras do dia fora do português (por enquanto, inglês dos EUA).
   O texto do Lecionário (NABRE) é © CCD e não pode ser copiado: a página
   mostra as referências, o áudio oficial do podcast da USCCB e o link para
   a página do dia no site da USCCB. Dados: /api/daily-readings-en do OratioAPI.
   ============================================================ */

const API_BASES = [
  import.meta.env.VITE_API_ORACAO,
  import.meta.env.DEV ? 'http://localhost:3000' : '',
  'https://daily-prayer-api.vercel.app',
].filter(Boolean);

// Cores da API Liturgical Calendar -> nomes usados no site (que já têm tradução).
const COLOR_NAMES = { green: 'Verde', red: 'Vermelho', purple: 'Roxo', white: 'Branco', rose: 'Rosa', pink: 'Rosa' };

const PARTS = [
  ['firstReading', msg('Primeira leitura')],
  ['psalm', msg('Salmo responsorial')],
  ['secondReading', msg('Segunda leitura')],
  ['acclamation', msg('Aclamação ao Evangelho')],
  ['gospel', msg('Evangelho')],
];

const MASSES = { night: msg('Missa da noite'), dawn: msg('Missa da aurora'), day: msg('Missa do dia') };

/** Data local do leitor (AAAA-MM-DD). */
function localIsoDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

function usccbPage(iso) {
  const [y, m, d] = iso.split('-');
  return `https://bible.usccb.org/bible/readings/${m}${d}${y.slice(2)}.cfm`;
}

async function fetchReadings(date) {
  for (const base of API_BASES) {
    try {
      const response = await fetch(`${base}/api/daily-readings-en?date=${date}`);
      if (response.ok) return await response.json();
    } catch {
      // tenta o próximo endereço
    }
  }
  return null;
}

function ReadingList({ set, t }) {
  return (
    <dl className="readings-en-list">
      {PARTS.filter(([key]) => set[key]).map(([key, label]) => (
        <div key={key} className="readings-en-item">
          <dt>{t(label)}</dt>
          <dd>{set[key]}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ReadingsEnglish() {
  const t = useT('readings');
  const [date] = useState(localIsoDate);
  const [data, setData] = useState(undefined);

  useEffect(() => {
    let active = true;
    fetchReadings(date).then((result) => active && setData(result));
    return () => { active = false; };
  }, [date]);

  if (data === undefined) {
    return (
      <main className="page page-loading" aria-busy="true">
        <RosaryLoader label={t('Buscando a liturgia de hoje…')} />
      </main>
    );
  }

  const colorName = COLOR_NAMES[data?.celebration?.color?.[0]];
  const color = LITURGICAL_COLORS[colorName] || '#B84A13';
  const usccbUrl = data?.usccbUrl || usccbPage(date);
  const readings = data?.readings || [];

  return (
    <main className="page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{data?.celebration?.name || t('Palavra de hoje')}</span>
          <h1 className="section-title">{t('Liturgia diária')}</h1>
        </div>
        <BibleFlip />
      </div>
      <p className="lead">{t('Acompanhe a liturgia e reserve alguns minutos para acolher a Palavra.')}</p>
      <div className="page-share">
        <ShareButton
          path="/home/leituras"
          title={t('Liturgia diária')}
          text={t('As leituras da Missa de hoje:')}
          label={t('Compartilhar a liturgia de hoje')}
        />
      </div>

      {colorName && (
        <p className="readings-en-color" style={{ color }}>
          <span aria-hidden="true" style={{ background: color }} />
          {t('Cor litúrgica - {cor}', { cor: t(colorName) })}
        </p>
      )}

      <article className="reading-card" style={{ '--liturgical-color': color }}>
        <p className="eyebrow reading-eyebrow">{t('Leituras da Missa de hoje')}</p>
        {data?.memorial && data.memorial !== data.celebration?.name && (
          <p className="readings-en-memorial">{t('Hoje também: {nome}', { nome: data.memorial })}</p>
        )}

        {readings.length === 1 && <ReadingList set={readings[0]} t={t} />}
        {readings.length > 1 &&
          readings.map((set) => (
            <section key={set.mass} className="readings-en-mass">
              <h2>{MASSES[set.mass] ? t(MASSES[set.mass]) : t('Missa')}</h2>
              <ReadingList set={set} t={t} />
            </section>
          ))}
        {readings.length === 0 && (
          <p className="reading-text">{t('As referências das leituras de hoje estão na página da USCCB.')}</p>
        )}

        {data?.audio?.url && (
          <div className="readings-en-audio">
            <p className="liturgy-label">
              <Headphones size={16} aria-hidden="true" /> {t('Ouça as leituras de hoje')}
            </p>
            <audio controls preload="none" src={data.audio.url}>
              <a href={data.audio.url}>{t('Baixar o áudio')}</a>
            </audio>
          </div>
        )}

        <div className="homily-source">
          <p>{t('O texto das leituras é o do Lecionário usado nos Estados Unidos, publicado pela USCCB.')}</p>
          <a className="btn" href={usccbUrl} target="_blank" rel="noopener noreferrer">
            {t('Ler as leituras de hoje na USCCB')}
            <ExternalLink size={16} aria-hidden="true" />
            <span className="sr-only">{t('(abre em nova aba)')}</span>
          </a>
        </div>
      </article>

      <p className="liturgy-mass-link">
        <Link to="/home/ordinario-da-missa">
          <Church size={16} aria-hidden="true" />
          {t('Acompanhe a Missa de hoje, parte por parte')}
        </Link>
        <Link to="/home/canticos">
          <Music size={16} aria-hidden="true" />
          {t('Cânticos para cada momento da Missa')}
        </Link>
      </p>
      <p className="liturgy-source">
        {t.rich('Leituras: Lecionário da Missa © <b>Confraternity of Christian Doctrine</b>, no site da USCCB. Áudio: podcast Daily Mass Readings da USCCB. Referências: Liturgical Calendar API.', {
          b: (c) => <strong>{c}</strong>,
        })}
      </p>
    </main>
  );
}

import { useEffect, useState } from 'react';
import { X, BookOpen, ExternalLink, Church, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from '../i18n/router';
import { isAlleluiaSuppressed } from '../utils/liturgicalCalendar';
import BibleFlip from '../components/anim/BibleFlip';
import RosaryLoader from '../components/anim/RosaryLoader';
import ShareButton from '../components/ShareButton';
import { ACCLAMATION, DIALOGUE } from '../data/massOrder';
import { LITURGY_API_URL, LITURGICAL_COLORS as liturgicalColors } from '../utils/liturgyApi';
import ReadingsEnglish from '../components/ReadingsEnglish';
import { useLocale, useT } from '../i18n';

/* ── Fallback readings when API is unavailable ── */
const fallback = {
  primeiraLeitura: [
    {
      referencia: 'Is 55, 6-9',
      titulo: 'Buscai o Senhor enquanto pode ser achado',
      texto:
        'Buscai o Senhor enquanto pode ser achado; invocai-o enquanto está perto. Que o ímpio abandone seu caminho e o homem mau, seus pensamentos; volte ao Senhor, que terá piedade dele.',
    },
  ],
  salmo: [
    {
      referencia: 'Sl 62',
      titulo: 'A minha alma tem sede de Deus',
      texto:
        'Sois, ó Senhor, o meu Deus! Desde a aurora ansioso vos busco. A minha alma tem sede de vós.',
    },
  ],
  evangelho: [
    {
      referencia: 'Mt 11, 28',
      titulo: 'Vinde a mim',
      texto:
        'Vinde a mim, todos vós que estais cansados e fatigados sob o peso dos vossos fardos, e eu vos darei descanso.',
    },
  ],
  homilia: [
    {
      referencia: 'Homilia Diária',
      titulo: 'Homilia do dia',
      texto: 'Não foi possível carregar o trecho da homilia de hoje agora. Você pode lê-la diretamente no site da Canção Nova.',
      url: 'https://homilia.cancaonova.com/pb/',
    }
  ]
};

// A homilia é conteúdo autoral da Canção Nova: o site mostra só um trecho e leva ao texto completo.
const HOMILY_EXCERPT_MAX = 600;
const GOSPEL_QUOTE = /^(Naquele tempo|Em verdade|[“"«])/;

/** Garante um trecho curto mesmo se a API devolver o texto inteiro (versões antigas). */
function toExcerpt(text) {
  if (text.length <= HOMILY_EXCERPT_MAX) return text;
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    // Descarta subtítulos (linhas curtas sem pontuação final).
    .filter((t) => t && (t.length > 80 || /[.!?…”"]$/.test(t)));
  const start = paragraphs.findIndex((t) => !GOSPEL_QUOTE.test(t));
  let excerpt = '';
  for (const paragraph of paragraphs.slice(Math.max(start, 0))) {
    excerpt = excerpt ? `${excerpt}\n\n${paragraph}` : paragraph;
    if (excerpt.length >= 280) break;
  }
  if (excerpt.length <= HOMILY_EXCERPT_MAX) return excerpt;
  const cut = excerpt.slice(0, HOMILY_EXCERPT_MAX);
  const end = cut.lastIndexOf('. ');
  return end > 280 ? cut.slice(0, end + 1) : `${cut.trimEnd()}…`;
}

const tabNames = {
  primeiraLeitura: '1ª Leitura',
  salmo: 'Salmo',
  segundaLeitura: '2ª Leitura',
  evangelho: 'Evangelho',
  homilia: 'Homilia',
};

/* ── Salmo responsorial: o refrão é repetido depois de cada estrofe ── */
function PsalmText({ reading }) {
  const stanzas = (reading.texto || '')
    .split('\n')
    .map((line) => line.replace(/^\s*[–—-]\s*/, '').trim())
    .filter(Boolean);
  const refrain = reading.refrao?.trim();

  if (!refrain) {
    return <p className="reading-text">{reading.texto}</p>;
  }

  return (
    <div className="psalm-text">
      <p className="psalm-refrain">
        <span className="psalm-r">R.</span> {refrain}
      </p>
      {stanzas.map((stanza, i) => (
        <div key={i} className="psalm-stanza">
          <p className="reading-text">— {stanza}</p>
          <p className="psalm-refrain">
            <span className="psalm-r">R.</span> {refrain}
          </p>
        </div>
      ))}
    </div>
  );
}

// Fora do português, as leituras vêm da USCCB (referências, áudio e link).
export default function Leituras() {
  const { locale } = useLocale();
  return locale === 'pt' ? <LeiturasPt /> : <ReadingsEnglish />;
}

function LeiturasPt() {
  const t = useT('readings');
  const [data, setData] = useState(null);
  const [liturgia, setLiturgia] = useState('Liturgia diária');
  const [color, setColor] = useState('#B84A13');
  const [active, setActive] = useState('evangelho');
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    // 1. Fetch liturgia da API principal
    const fetchLiturgia = fetch(LITURGY_API_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Falha na API da Liturgia');
        return r.json();
      });

    // 2. Fetch Homilia do backend (/api/daily-reflection)
    const candidateBases = [
      import.meta.env.VITE_API_ORACAO,
      import.meta.env.DEV ? 'http://localhost:3000' : '',
      'https://daily-prayer-api.vercel.app',
    ].filter(Boolean);

    const fetchHomilia = (async () => {
      for (const baseUrl of candidateBases) {
        try {
          const response = await fetch(`${baseUrl}/api/daily-homily`);
          if (!response.ok) continue;

          return await response.json();
        } catch {
          // tenta o próximo candidato
        }
      }

      return null;
    })();

    Promise.allSettled([fetchLiturgia, fetchHomilia]).then((results) => {
      let combinedData = {
        primeiraLeitura: [],
        salmo: [],
        segundaLeitura: [],
        evangelho: [],
        homilia: []
      };
      
      if (results[0].status === 'fulfilled' && results[0].value?.leituras) {
        const d = results[0].value;
        const leituras = d.leituras;

        combinedData.primeiraLeitura = (leituras.primeiraLeitura && leituras.primeiraLeitura.length > 0)
          ? leituras.primeiraLeitura
          : fallback.primeiraLeitura;

        combinedData.salmo = (leituras.salmo && leituras.salmo.length > 0)
          ? leituras.salmo
          : fallback.salmo;

        combinedData.segundaLeitura = leituras.segundaLeitura || [];

        combinedData.evangelho = (leituras.evangelho && leituras.evangelho.length > 0)
          ? leituras.evangelho
          : fallback.evangelho;

        setLiturgia(d.liturgia || 'Liturgia diária');
        setColor(liturgicalColors[d.cor] || '#B84A13');
      } else {
        // Se a API da liturgia falhar completamente, usa o fallback para as leituras
        combinedData.primeiraLeitura = fallback.primeiraLeitura;
        combinedData.salmo = fallback.salmo;
        combinedData.evangelho = fallback.evangelho;
      }

      // Homilia: { title, excerpt, url } do endpoint /api/daily-homily (só um trecho + link).
      if (results[1].status === 'fulfilled' && results[1].value) {
        const homiliaData = results[1].value;
        const content = homiliaData.excerpt || homiliaData.content || homiliaData.texto || '';
        const title = homiliaData.title || homiliaData.titulo || 'Homilia do dia';

        if (content) {
          combinedData.homilia = [
            {
              referencia: 'Homilia Diária',
              titulo: title,
              texto: toExcerpt(content),
              url: homiliaData.url || fallback.homilia[0].url,
              // A Canção Nova ainda não publicou a de hoje: a API devolve a mais recente.
              dataAnterior: homiliaData.isFromPreviousDay ? homiliaData.date : null,
            }
          ];
        } else {
          combinedData.homilia = fallback.homilia;
        }
      } else {
        combinedData.homilia = fallback.homilia;
      }

      setData(combinedData);
    });
  }, []);



  // Lock scroll when focus mode is active
  useEffect(() => {
    if (focus) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [focus]);

  /* ── Loading state ── */
  if (!data) {
    return (
      <main className="page page-loading" aria-busy="true">
        <RosaryLoader label={t('Buscando a liturgia de hoje…')} />
      </main>
    );
  }

  // Na Quaresma o Aleluia é substituído por outra aclamação.
  const alleluiaSuppressed = /quaresma|cinzas|paix[aã]o|semana santa/i.test(liturgia) || isAlleluiaSuppressed();

  const available = Object.keys(tabNames).filter((k) => data[k] && data[k].length > 0);
  const reading = data[active]?.[0] || data[available[0]]?.[0];

  /* ── Reading card component ── */
  const ReadingCard = ({ expanded = false }) => (
    <article
      className="reading-card"
      style={{
        '--liturgical-color': color,
        fontSize: expanded ? '1.1rem' : undefined,
      }}
    >
      <p className="eyebrow reading-eyebrow">
        {tabNames[active]} {reading.referencia && `· ${reading.referencia}`}
      </p>
      <h2>{reading.titulo}</h2>

      {active === 'evangelho' && (
        <div className="liturgy-dialogue">
          <p className="liturgy-label">{t('Aclamação ao Evangelho')}</p>
          {alleluiaSuppressed ? (
            <p className="liturgy-acclamation">{ACCLAMATION.lent}</p>
          ) : (
            <p className="liturgy-acclamation">{ACCLAMATION.alleluia}</p>
          )}
          <p>
            <strong>— {DIALOGUE.greeting[0]}</strong>
            <br />
            — {DIALOGUE.greeting[1]}
          </p>
          <p>
            <strong>— {reading.titulo || 'Proclamação do Evangelho de Jesus Cristo'}.</strong>
            <br />
            — {DIALOGUE.gospelAnnounce}
          </p>
        </div>
      )}

      {active === 'salmo' ? (
        <PsalmText reading={reading} />
      ) : (
        <p className="reading-text">{reading.texto}</p>
      )}

      {(active === 'primeiraLeitura' || active === 'segundaLeitura') && (
        <p className="reading-text liturgy-response">
          <strong>— {DIALOGUE.wordOfTheLord[0]}</strong>
          <br />
          — {DIALOGUE.wordOfTheLord[1]}
        </p>
      )}

      {active === 'homilia' && reading.url && (
        <div className="homily-source">
          {reading.dataAnterior ? (
            <p>
              {t.rich('A homilia de hoje ainda não foi publicada. Este é um trecho da homilia de {data}, publicada pela <b>Canção Nova</b>.', {
                data: reading.dataAnterior.split('-').reverse().slice(0, 2).join('/'),
                b: (c) => <strong>{c}</strong>,
              })}
            </p>
          ) : (
            <p>{t.rich('Trecho da homilia do dia, publicada pela <b>Canção Nova</b>.', { b: (c) => <strong>{c}</strong> })}</p>
          )}
          <a className="btn" href={reading.url} target="_blank" rel="noopener noreferrer">
            {t('Ler a homilia completa na Canção Nova')}
            <ExternalLink size={16} aria-hidden="true" />
            <span className="sr-only">{t('(abre em nova aba)')}</span>
          </a>
        </div>
      )}

      {active === 'evangelho' && (
        <p className="reading-text liturgy-response">
          <strong>— {DIALOGUE.gospelEnd[0]}</strong>
          <br />
          — {DIALOGUE.gospelEnd[1]}
        </p>
      )}
    </article>
  );

  return (
    <>
    <main className="page">
      {/* ── Page header ── */}
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{liturgia && liturgia !== 'Liturgia diária' ? liturgia : 'Palavra de hoje'}</span>
          <h1 className="section-title">{t('Liturgia diária')}</h1>
        </div>
        <BibleFlip />
      </div>
      <p className="lead">
        {t('Acompanhe a liturgia e reserve alguns minutos para acolher a Palavra.')}
      </p>
      <div className="page-share">
        <ShareButton
          path="/home/leituras"
          title={t('Liturgia diária')}
          text="A liturgia e o Evangelho de hoje, para rezar com calma:"
          label={t('Compartilhar a liturgia de hoje')}
        />
      </div>

      {/* ── Liturgical color indicator ── */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginTop: '0.75rem',
          fontSize: '0.82rem',
          color: color,
          fontWeight: 600,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: color,
            display: 'inline-block',
          }}
        />
        {t('Cor litúrgica - {cor}', { cor: t(Object.entries(liturgicalColors).find(([, c]) => c === color)?.[0] || 'Desconhecida') })}
      </div>

      {/* ── Tabs ── */}
      <div className="tabs">
        {available.map((k) => (
          <button
            className={`tab ${active === k ? 'active' : ''}`}
            style={active === k ? { '--liturgical-color': color } : {}}
            onClick={() => setActive(k)}
            key={k}
          >
            {tabNames[k]}
          </button>
        ))}
      </div>

      {/* ── Reading content ── */}
      <div className="reading-actions">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }}
            style={{ width: '100%' }}
          >
            <ReadingCard />
          </motion.div>
        </AnimatePresence>

      </div>

      <AnimatePresence>
        {focus && (
          <motion.div
            className="focus-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="focus-header">
              <span className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <BookOpen size={15} />
                {t('Modo foco')}
              </span>
              <button className="btn-ghost btn" onClick={() => setFocus(false)}>
                <X size={16} />
                {t('Fechar')}
              </button>
            </div>
            <ReadingCard expanded />
          </motion.div>
        )}
      </AnimatePresence>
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
    <a 
      href='https://liturgia.cancaonova.com/pb/' 
      target="_blank" rel="noopener noreferrer" 
      className="liturgy-source">
      {t.rich('Fonte: Liturgia Diária - <b>Canção Nova</b>', { b: (c) => <strong>{c}</strong> })}
    </a>
    </main>
    </>
  );
}

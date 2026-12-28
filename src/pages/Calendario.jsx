import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Link } from '../i18n/router';
import { ChevronLeft, ChevronRight, Search, X, CalendarDays } from 'lucide-react';
import Bell from '../components/anim/Bell';
import LiturgicalYearRing from '../components/anim/LiturgicalYearRing';
import LiturgicalCycles from '../components/LiturgicalCycles';
import FilterPanel from '../components/FilterPanel';
import {
  EVENT_TYPES,
  getYearEvents,
  localizeEvent,
  getLiturgicalSeason,
  makeDate,
  toKey,
  fromKey,
  normalizeText,
} from '../utils/liturgicalCalendar';
import { msg, useDates, useT } from '../i18n';
import { useSaints } from '../i18n/content';

const ALL_TYPES = Object.keys(EVENT_TYPES);

// Dias de preceito (Missa obrigatória) são marcados com uma cruz, sem cor,
// independentemente do tipo de celebração.
const PRECEPT_TYPES = ['domingo', 'santo'];
// A cor de fundo mostra o tipo de celebração, nesta ordem de prioridade.
const FILL_PRIORITY = ['solenidade', 'festaSanto', 'feriado', 'facultativo'];

const LEGEND = [
  { id: 'preceito', types: PRECEPT_TYPES, label: msg('Dia de preceito (Missa obrigatória)'), isPrecept: true },
  ...FILL_PRIORITY.map((t) => ({ id: t, types: [t], label: EVENT_TYPES[t].label, color: EVENT_TYPES[t].color })),
];

const SEASON_LABEL = {
  advento: msg('Tempo do Advento'),
  natal: msg('Tempo do Natal'),
  quaresma: msg('Tempo da Quaresma'),
  triduo: msg('Tríduo Pascal'),
  pascoa: msg('Tempo Pascal'),
  comum: msg('Tempo Comum'),
};

const LONG_DATE = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
const MONTH_YEAR = { month: 'long', year: 'numeric' };

// Formas de pesquisar: pelo nome da celebração, por uma data ou por um mês.
const SEARCH_MODES = [
  { id: 'nome', label: msg('Celebração') },
  { id: 'data', label: msg('Data') },
  { id: 'mes', label: msg('Mês') },
];

const pad = (n) => String(n).padStart(2, '0');

// Posição de cada cartão do carrossel (x em % da largura do próprio cartão).
// O que entra vem de fora, do lado para onde se anda; o que sai vai para o outro lado.
const SIDE_X = 70;
const SIDE = { scale: 0.64, opacity: 0.8 };
const CAROUSEL = {
  current: { x: '0%', scale: 1, opacity: 1, zIndex: 2 },
  prev: { x: `-${SIDE_X}%`, ...SIDE, zIndex: 1 },
  next: { x: `${SIDE_X}%`, ...SIDE, zIndex: 1 },
  enter: (dir) => ({ x: `${(dir || 1) * SIDE_X * 2}%`, scale: 0.45, opacity: 0, zIndex: 0 }),
  exit: (dir) => ({ x: `${-(dir || 1) * SIDE_X * 2}%`, scale: 0.45, opacity: 0, zIndex: 0 }),
};
const CAROUSEL_SPRING = { type: 'spring', stiffness: 220, damping: 30, mass: 0.9 };
const SHORT_DATE = { weekday: 'short', day: '2-digit', month: 'short' };

function TypeBadges({ types }) {
  const t = useT('calendar');
  return (
    <span className="calendar-type-badges">
      {types.map((type) => (
        <span key={type} className="calendar-type-badge" style={{ '--type-color': EVENT_TYPES[type].color }}>
          {t(EVENT_TYPES[type].label)}
        </span>
      ))}
    </span>
  );
}

export default function Calendario() {
  const t = useT('calendar');
  const dates = useDates();
  const { getSaint } = useSaints();
  const todayKey = toKey(new Date());
  // O calendário mostra um mês por vez: começa no mês de hoje e troca pelas setas ou pela pesquisa.
  const [view, setView] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth(), dir: 0 }));
  const { year, month, dir } = view;
  const goToMonth = (y, m) => setView({ year: y, month: m, dir: Math.sign(y * 12 + m - (year * 12 + month)) });
  const [mode, setMode] = useState('nome');
  // Filtro "Mostrar só": nenhuma escolha mostra todas as datas.
  const [shown, setShown] = useState([]);
  const activeTypes = useMemo(
    () => new Set(shown.length ? LEGEND.filter((l) => shown.includes(l.id)).flatMap((l) => l.types) : ALL_TYPES),
    [shown]
  );
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const panelRef = useRef(null);

  // Ao escolher um dia, sobe até o painel com as informações dele, no topo da página.
  const selectDay = (key) => {
    setSelectedKey(key);
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Nomes e notas no idioma da página (a busca também procura no nome traduzido).
  const events = useMemo(
    () =>
      new Map(
        [year - 1, year, year + 1].flatMap((y) =>
          [...getYearEvents(y)].map(([key, list]) => [key, list.map((e) => localizeEvent(e, t, dates.tag, getSaint))]),
        ),
      ),
    [year, t, dates.tag, getSaint],
  );
  const normalizedQuery = normalizeText(query.trim());

  // Eventos visíveis de cada dia, já aplicando legenda e busca.
  const visibleByDay = useMemo(() => {
    const map = new Map();
    for (const [key, list] of events) {
      const visible = list
        .map((e) => ({ ...e, types: e.types.filter((t) => activeTypes.has(t)) }))
        .filter((e) => e.types.length > 0)
        .filter((e) => !normalizedQuery || normalizeText(e.name).includes(normalizedQuery));
      if (visible.length > 0) map.set(key, visible);
    }
    return map;
  }, [events, activeTypes, normalizedQuery]);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return [...visibleByDay.entries()]
      .filter(([key]) => key.startsWith(`${year}-`))
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([key, list]) => list.map((e) => ({ key, ...e })));
  }, [visibleByDay, normalizedQuery, year]);


  // Mostra o mês de uma data (e, se pedido, escolhe o dia).
  const showMonth = (y, m, dayKey) => {
    goToMonth(y, m);
    const today = new Date();
    setSelectedKey(dayKey ?? (y === today.getFullYear() && m === today.getMonth() ? todayKey : `${y}-${pad(m + 1)}-01`));
  };

  const changeMonth = (delta) => {
    const d = new Date(year, month + delta, 1);
    showMonth(d.getFullYear(), d.getMonth());
  };

  const goToday = () => showMonth(new Date().getFullYear(), new Date().getMonth(), todayKey);
  const isCurrentMonth = year === new Date().getFullYear() && month === new Date().getMonth();

  // Resultado da pesquisa por nome: troca o mês mostrado pelo da data escolhida.
  const pickResult = (key) => {
    const d = fromKey(key);
    goToMonth(d.getFullYear(), d.getMonth());
    selectDay(key);
  };

  const onPickDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const d = fromKey(value);
    showMonth(d.getFullYear(), d.getMonth(), value);
  };

  const onPickMonth = (value) => {
    const m = value.match(/^(\d{4})-(\d{2})$/);
    if (m) showMonth(Number(m[1]), Number(m[2]) - 1);
  };

  const changeMode = (id) => {
    setMode(id);
    if (id !== 'nome') setQuery('');
  };

  const selectedDate = fromKey(selectedKey);
  const selectedEvents = events.get(selectedKey) ?? [];

  return (
    <main className="page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Ano litúrgico')}</span>
          <h1 className="section-title">{t('Calendário Católico')}</h1>
        </div>
        <Bell />
      </div>
      <p className="lead">
        {t('Domingos de preceito, dias santos de guarda, principais celebrações da Igreja e feriados nacionais do Brasil.')}
      </p>

      <LiturgicalCycles />

      <div className="calendar-toolbar">
        <div className="calendar-search-box">
          <div className="calendar-search-modes" role="group" aria-label={t('Pesquisar por')}>
            {SEARCH_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={mode === m.id ? 'active' : ''}
                aria-pressed={mode === m.id}
                onClick={() => changeMode(m.id)}
              >
                {t(m.label)}
              </button>
            ))}
          </div>

          {mode === 'nome' && (
            <div className="search-wrapper calendar-search">
              <Search size={16} className="search-icon" />
              <input
                className="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Pesquisar por nome (ex.: Páscoa, Aparecida, Natal)')}
                aria-label={t('Pesquisar datas por nome')}
              />
              {query && (
                <button className="calendar-clear-search" onClick={() => setQuery('')} aria-label={t('Limpar pesquisa')}>
                  <X size={16} />
                </button>
              )}
            </div>
          )}
          {mode === 'data' && (
            <input
              type="date"
              className="search calendar-picker"
              value={selectedKey}
              onChange={(e) => onPickDate(e.target.value)}
              aria-label={t('Escolha uma data')}
            />
          )}
          {mode === 'mes' && (
            <input
              type="month"
              className="search calendar-picker"
              value={`${year}-${pad(month + 1)}`}
              onChange={(e) => onPickMonth(e.target.value)}
              aria-label={t('Escolha um mês')}
            />
          )}
        </div>
      </div>

      {/* O filtro fica no botão; a legenda embaixo só explica as cores. */}
      <FilterPanel
        groups={[
          {
            id: 'mostrar',
            label: t('Mostrar só'),
            hint: t('Sem escolha, o calendário mostra todas as datas.'),
            multiple: true,
            options: LEGEND.map((l) => ({ id: l.id, label: t(l.label) })),
          },
        ]}
        values={{ mostrar: shown }}
        onApply={(v) => setShown(v.mostrar)}
      />

      <ul className="calendar-legend" aria-label={t('Legenda das cores')}>
        {LEGEND.map((item) => (
          <li
            key={item.id}
            className={`calendar-legend-item ${item.isPrecept ? 'is-precept' : ''}`}
            style={item.color ? { '--type-color': item.color } : undefined}
          >
            {item.isPrecept ? (
              <span className="calendar-legend-cross" aria-hidden="true">✝</span>
            ) : (
              <span className="calendar-legend-dot" aria-hidden="true" />
            )}
            {t(item.label)}
          </li>
        ))}
      </ul>

      <p className="calendar-legend-help">
        {t.rich('A <b>cruz (✝)</b> marca os dias de preceito: todos os domingos e os dias santos de guarda, em que a participação na Missa é obrigatória. A <b>cor de fundo</b> indica o tipo de celebração, e os <b>pontinhos</b> mostram outras marcações no mesmo dia. O anel dourado indica o dia de hoje.', { b: (c) => <strong>{c}</strong> })}
      </p>

      {normalizedQuery ? (
        <section className="calendar-results" aria-live="polite">
          <h2 className="calendar-panel-title">
            {searchResults.length === 1
              ? t('{n} resultado para “{busca}” em {ano}', { n: 1, busca: query.trim(), ano: year })
              : t('{n} resultados para “{busca}” em {ano}', { n: searchResults.length, busca: query.trim(), ano: year })}
          </h2>
          {searchResults.length === 0 ? (
            <p className="calendar-empty">{t('Nenhuma data encontrada. Verifique os filtros ou tente outro nome.')}</p>
          ) : (
            <ul className="calendar-results-list">
              {searchResults.map((r) => (
                <li key={`${r.key}-${r.name}`}>
                  <button
                    className={`calendar-result ${selectedKey === r.key ? 'active' : ''}`}
                    onClick={() => pickResult(r.key)}
                  >
                    <span className="calendar-result-date">{dates.format(fromKey(r.key), SHORT_DATE)}</span>
                    <span className="calendar-result-name">{r.name}</span>
                    <TypeBadges types={r.types} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {/* Anel do ano litúrgico: cada tempo na sua cor e um ponto no dia de hoje */}
      <div className="calendar-year-ring">
        <LiturgicalYearRing />
      </div>

      <section className="calendar-day-panel" aria-live="polite" ref={panelRef}>
        <div className="calendar-day-panel-head">
          <CalendarDays size={18} />
          <h2 className="calendar-panel-title">{dates.format(selectedDate, LONG_DATE)}</h2>
        </div>
        <p className="calendar-season">{t(SEASON_LABEL[getLiturgicalSeason(selectedDate)])}</p>
        {selectedEvents.length === 0 ? (
          <p className="calendar-empty">{t('Nenhuma celebração especial marcada para este dia.')}</p>
        ) : (
          <ul className="calendar-day-events">
            {selectedEvents.map((e) => (
              <li key={e.name}>
                <strong>{e.name}</strong>
                <TypeBadges types={e.types} />
                {e.note && <p>{e.note}</p>}
                {e.saints?.map((slug) => (
                  <Link key={slug} to={`/home/santos/${slug}`} className="prayer-saint-link">
                    {t('Conheça {nome}', { nome: getSaint(slug)?.name })}
                    <ChevronRight size={15} />
                  </Link>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Carrossel: o mês mostrado no centro e, dos lados, a prévia do anterior e do próximo.
          Tocar numa prévia (ou deslizar o dedo) troca o mês. */}
      {/* Carrossel: o mês mostrado no centro e, dos lados, a prévia translúcida do anterior e do
          próximo. Tocar numa prévia ou arrastar o mês para o lado troca o mês, com o cartão deslizando. */}
      <MotionConfig reducedMotion="user">
      <div className="calendar-carousel">
        <AnimatePresence initial={false} custom={dir}>
        {[-1, 0, 1].map((offset) => {
          const d = new Date(year, month + offset, 1);
          const y = d.getFullYear();
          const monthIndex = d.getMonth();
          const monthName = dates.months[monthIndex];
          const preview = offset !== 0;
          const firstDay = makeDate(y, monthIndex + 1, 1);
          const daysInMonth = new Date(y, monthIndex + 1, 0).getDate();
          const blanks = firstDay.getDay();
          const label = t('{mes} de {ano}', { mes: monthName, ano: y });

          return (
            <motion.section
              key={`${y}-${monthIndex}`}
              custom={dir}
              variants={CAROUSEL}
              initial="enter"
              animate={preview ? (offset < 0 ? 'prev' : 'next') : 'current'}
              exit="exit"
              transition={CAROUSEL_SPRING}
              className={`calendar-month ${preview ? 'calendar-month--preview' : 'calendar-month--current'}`}
              aria-label={label}
              aria-hidden={preview || undefined}
              onClick={preview ? () => changeMonth(offset) : undefined}
              // O mês do centro pode ser arrastado para o lado, como uma página.
              drag={preview ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={(e, info) => {
                const swipe = info.offset.x + info.velocity.x * 0.2;
                if (Math.abs(swipe) > 80) changeMonth(swipe < 0 ? 1 : -1);
              }}
            >
              {preview ? (
                <h3 className="calendar-month-title">
                  {monthName}
                  {y !== year && <span className="calendar-month-year"> {y}</span>}
                </h3>
              ) : (
                <div className="calendar-month-head">
                  <h3 className="calendar-month-title calendar-month-label" aria-live="polite">
                    {dates.format(firstDay, MONTH_YEAR)}
                  </h3>
                  {!isCurrentMonth && (
                    <button type="button" className="calendar-today-btn" onClick={goToday}>
                      {t('Hoje')}
                    </button>
                  )}
                </div>
              )}
              <div className="calendar-weekdays" aria-hidden="true">
                {dates.weekdaysNarrow.map((wd, i) => (
                  <span key={i}>{wd}</span>
                ))}
              </div>
              <div className="calendar-days">
                {Array.from({ length: blanks }, (_, i) => (
                  <span key={`b${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const key = toKey(makeDate(y, monthIndex + 1, day));
                  const visible = visibleByDay.get(key);
                  const types = visible ? [...new Set(visible.flatMap((e) => e.types))] : [];
                  const isPrecept = types.some((tp) => PRECEPT_TYPES.includes(tp));
                  const fillTypes = FILL_PRIORITY.filter((tp) => types.includes(tp));
                  const mainType = fillTypes[0];
                  const dimmed = normalizedQuery && !visible;

                  return (
                    <button
                      key={key}
                      tabIndex={preview ? -1 : undefined}
                      className={[
                        'calendar-day',
                        mainType ? 'is-marked' : '',
                        isPrecept ? 'is-precept' : '',
                        key === todayKey ? 'is-today' : '',
                        key === selectedKey ? 'is-selected' : '',
                        dimmed ? 'is-dimmed' : '',
                      ].join(' ')}
                      style={mainType ? { '--type-color': EVENT_TYPES[mainType].color } : undefined}
                      onClick={preview ? undefined : () => selectDay(key)}
                      aria-label={`${t('{dia} de {mes}', { dia: day, mes: monthName })}${isPrecept ? ` (${t('dia de preceito')})` : ''}${visible ? `: ${visible.map((e) => e.name).join(', ')}` : ''}`}
                      data-tip={!preview && visible ? visible.map((e) => e.name).join(' · ') : undefined}
                    >
                      {isPrecept && (
                        <span className="calendar-day-cross" aria-hidden="true">
                          ✝
                        </span>
                      )}
                      <span className="calendar-day-number">{day}</span>
                      {fillTypes.length > 1 && (
                        <span className="calendar-day-dots">
                          {fillTypes.slice(1).map((tp) => (
                            <span key={tp} style={{ background: EVENT_TYPES[tp].color }} />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {preview && (
                <span className="calendar-preview-hint" aria-hidden="true">
                  {offset < 0 ? <ChevronLeft size={16} /> : null}
                  {offset < 0 ? t('Mês anterior') : t('Próximo mês')}
                  {offset > 0 ? <ChevronRight size={16} /> : null}
                </span>
              )}
            </motion.section>
          );
        })}
        </AnimatePresence>
      </div>
      </MotionConfig>

      <p className="calendar-footnote">
        {t('Datas conforme o calendário litúrgico da CNBB. Solenidades transferidas para o domingo no Brasil (Epifania, Ascensão, São Pedro e São Paulo, Assunção e Todos os Santos) aparecem na data em que são celebradas. Feriados estaduais e municipais não estão incluídos.')}
      </p>
    </main>
  );
}

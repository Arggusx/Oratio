import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link, Navigate } from '../i18n/router';
import { ArrowRight, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import RosaryGuide from '../components/RosaryGuide';
import SaoBentoSection from '../components/SaoBentoSection';
import ConfessionGuide from '../components/ConfessionGuide';
import Candle from '../components/anim/Candle';
import { AmenButton } from '../components/anim/AnimatedIcons';
import { LoadMoreButton } from '../components/LoadMore';
import FilterPanel from '../components/FilterPanel';
import { useLoadMore } from '../utils/useLoadMore';
import { moments } from '../data/prayers';
import { usePrayers, useRosaryContent, useSaints } from '../i18n/content';
import { intentions } from '../data/saints';
import { normalizeText } from '../utils/liturgicalCalendar';
import { msg, useT } from '../i18n';

function PrayerAccordion({ prayer, isOpen, onToggle }) {
  const t = useT('prayers');
  const { getSaint } = useSaints();
  const saint = prayer.saint ? getSaint(prayer.saint) : null;

  return (
    <div className={`accordion ${isOpen ? 'open' : ''}`}>
      <button className="accordion-trigger" onClick={onToggle} aria-expanded={isOpen}>
        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
          <small className="prayer-badge">{t(prayer.category)}</small>
          <span>{prayer.title}</span>
        </span>
        <ChevronDown size={18} className="accordion-icon" />
      </button>
      <div className="accordion-content">
        <div>
          <div className="accordion-body">
            <p
              className="prayer-accordion-text"
              lang={prayer.ptOnly ? 'pt-BR' : undefined}
              dangerouslySetInnerHTML={{ __html: prayer.text }}
            />
            {prayer.latin && (
              <p className="prayer-accordion-latin" lang="la">
                <strong>{t('Em latim:')}</strong> {prayer.latin}
              </p>
            )}
            {prayer.note && <p className="prayer-accordion-note">{prayer.note}</p>}
            {prayer.ptOnly && <p className="prayer-accordion-note">{t('Sem versão tradicional neste idioma: a oração aparece em português.')}</p>}
            {prayer.source && <p className="prayer-now-source">{prayer.source}</p>}
            <AmenButton />
            {saint && (
              <Link to={`/home/santos/${saint.slug}`} className="prayer-saint-link">
                {t('Conheça {nome}', { nome: saint.name })}
                <ChevronRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Quantas orações aparecem antes do botão "Ver mais".
const PRAYERS_PAGE_SIZE = 10;

// O valor fica em português (é o que está nos dados); só o rótulo é traduzido.
const categories = [msg('Diárias'), msg('Marianas'), msg('Santos'), msg('Sacramentais'), msg('Terço')];

const filterGroups = [
  { id: 'category', label: msg('Categoria'), options: categories.map((c) => ({ id: c, label: c })) },
  { id: 'moment', label: msg('Quando rezar?'), options: moments },
  { id: 'intention', label: msg('Para que você quer rezar?'), options: intentions },
];

/** Grupos de filtro com os rótulos no idioma atual. */
const translateGroups = (groups, t) =>
  groups.map((g) => ({ ...g, label: t(g.label), options: g.options.map((o) => ({ ...o, label: t(o.label) })) }));

function matchesFilters(p, { category, moment, intention }) {
  return (
    (!category || p.category === category) &&
    (!moment || p.moments?.includes(moment)) &&
    (!intention || p.intentions?.includes(intention))
  );
}

const SECTIONS = [
  { id: 'terco', label: msg('Terço Tradicional') },
  { id: 'nordico', label: msg('Terço Nórdico') },
  { id: 'oracoes', label: msg('Orações') },
  { id: 'confissao', label: msg('Confissão') },
];

// Auréola sobre uma figura: ícone do cartão que leva à aba Santos.
function HaloIcon() {
  return (
    <svg className="feature-card-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <ellipse cx="24" cy="9.5" rx="9" ry="3" className="halo" />
      <circle cx="24" cy="19" r="6" className="figure" />
      <path d="M12 42c0-8 5.4-13.5 12-13.5S36 34 36 42" className="figure" />
      <path d="M24 31v8M20.5 34.5h7" className="figure" />
    </svg>
  );
}

// Nove contas em arco: ícone do cartão das novenas.
function NovenaIcon() {
  return (
    <svg className="feature-card-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.1 + (0.8 * i) / 8);
        return <circle key={i} cx={24 - 16 * Math.cos(a)} cy={30 - 16 * Math.sin(a)} r="2.6" className={i < 4 ? 'halo' : 'figure'} />;
      })}
      <path d="M24 30v12M19 35h10" className="figure" />
    </svg>
  );
}

export default function Oracoes() {
  const t = useT('prayers');
  const prayers = usePrayers();
  const { saints, getSaint } = useSaints();
  const { traditionalRosaryData, nordicRosaryData } = useRosaryContent();
  // A aba fica na URL (?secao=oracoes) para poder ser compartilhada.
  const [searchParams, setSearchParams] = useSearchParams();
  const section = SECTIONS.some((s) => s.id === searchParams.get('secao')) ? searchParams.get('secao') : 'terco';
  const setSection = (id) => {
    setSearchParams(id === 'terco' ? {} : { secao: id }, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ category: null, moment: null, intention: null });
  const [openId, setOpenId] = useState(null);

  // A busca vale também para a contagem que aparece no botão "Aplicar filtros".
  const searched = useMemo(() => {
    const q = normalizeText(query);
    return prayers.filter((p) => {
      const saintName = p.saint ? getSaint(p.saint)?.name ?? '' : '';
      return normalizeText(`${t(p.category)} ${p.title} ${p.text} ${saintName}`).includes(q);
    });
  }, [query, prayers, t, getSaint]);
  const filtered = useMemo(() => searched.filter((p) => matchesFilters(p, filters)), [searched, filters]);

  // Com busca ou filtro ativo, mostra todas as orações encontradas.
  const isFiltering = query.trim() !== '' || Object.values(filters).some(Boolean);
  const { listed: listedPrayers, remaining, showMore } = useLoadMore(filtered, PRAYERS_PAGE_SIZE, {
    showAll: isFiltering,
  });

  // Santos ligados à intenção escolhida aparecem em destaque.
  const intentionSaints = filters.intention ? saints.filter((s) => s.intentions.includes(filters.intention)) : [];

  // A aba Santos mudou para a Escola da Fé.
  if (searchParams.get('secao') === 'santos') return <Navigate to="/home/escola-da-fe?secao=santos" replace />;

  return (
    <main className="page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Um caminho de oração')}</span>
          <h1 className="section-title">{t('Terço e Orações')}</h1>
        </div>
        <Candle />
      </div>
      <p className="lead">
        {t('Aprenda a rezar passo a passo, escolha sua devoção ou consulte orações tradicionais.')}
      </p>

      <div className="subnav-segmented" role="tablist" aria-label={t('Seções de Terço e Orações')}>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={section === s.id}
            className={section === s.id ? 'active' : ''}
            onClick={() => setSection(s.id)}
          >
            {t(s.label)}
          </button>
        ))}
      </div>

      <div className="prayer-layout-refactored">
        {section === 'terco' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <RosaryGuide layoutData={traditionalRosaryData} />
          </motion.div>
        )}

        {section === 'nordico' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <RosaryGuide layoutData={nordicRosaryData} />
          </motion.div>
        )}

        {section === 'oracoes' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="prayers-search-section"
          >
            {/* ── Destaques: novenas e aba Santos ── */}
            <div className="feature-cards">
              <Link to="/home/novenas" className="feature-card">
                <NovenaIcon />
                <span className="feature-card-text">
                  <span className="feature-card-eyebrow">{t('Nove dias de oração')}</span>
                  <strong>{t('Novenas')}</strong>
                  <span>{t('Comece uma novena e acompanhe cada dia, com as nove contas acendendo')}</span>
                </span>
                <ArrowRight size={20} className="feature-card-arrow" aria-hidden="true" />
              </Link>
              <Link to="/home/escola-da-fe?secao=santos" className="feature-card">
                <HaloIcon />
                <span className="feature-card-text">
                  <span className="feature-card-eyebrow">{t('Santos e intercessores')}</span>
                  <strong>{t('Conheça a história de cada santo')}</strong>
                  <span>
                    {t('{n} santos, cada um com uma página própria: vida, data da festa e orações', { n: saints.length })}
                  </span>
                </span>
                <ArrowRight size={20} className="feature-card-arrow" aria-hidden="true" />
              </Link>
            </div>

            {/* ── Busca e filtros ── */}
            <div className="search-wrapper">
              <Search size={16} className="search-icon" />
              <input
                className="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Buscar uma oração por nome, santo, palavra ou categoria...')}
                aria-label={t('Buscar oração')}
              />
            </div>

            <FilterPanel
              groups={translateGroups(filterGroups, t)}
              values={filters}
              onApply={setFilters}
              countResults={(draft) => searched.filter((p) => matchesFilters(p, draft)).length}
            />

            {intentionSaints.length > 0 && (
              <p className="intention-saints">
                {t('Santos invocados para isso:')}{' '}
                {intentionSaints.map((s, idx) => (
                  <span key={s.slug}>
                    {idx > 0 && ', '}
                    <Link to={`/home/santos/${s.slug}`}>{s.name}</Link>
                  </span>
                ))}
              </p>
            )}

            <div className="prayers-accordion-list">
              {listedPrayers.map((prayer) => (
                <PrayerAccordion
                  key={prayer.id}
                  prayer={prayer}
                  isOpen={openId === prayer.id}
                  onToggle={() => setOpenId(openId === prayer.id ? null : prayer.id)}
                />
              ))}
            </div>

            <LoadMoreButton remaining={remaining} onClick={showMore} label={t('Ver mais orações')} />

            {/* São Bento vem depois da lista, para a busca ficar logo no começo da aba. */}
            <SaoBentoSection />

            {filtered.length === 0 && (
              <p className="lead" style={{ textAlign: 'center', marginTop: '2rem' }}>
                {t('Nenhuma oração encontrada.')}
              </p>
            )}
          </motion.div>
        )}
        {section === 'confissao' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <ConfessionGuide
              header={
                <header className="rosary-header">
                  <h2 className="rosary-title">{t('Exame de consciência')}</h2>
                  <p className="rosary-intro">
                    {t('Prepare-se para a confissão: reze, marque o que se aplica a você e leve a lista com você.')}
                  </p>
                </header>
              }
            />
          </motion.div>
        )}
      </div>
    </main>
  );
}

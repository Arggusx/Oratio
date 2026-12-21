import { useMemo, useState } from 'react';
import { Link } from '../i18n/router';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Music, Search } from 'lucide-react';
import {
  canticos,
  canticoSeasons,
  fitsSeason,
  hasLyrics,
  massMoments,
  momentLabel,
  seasonFromTheme,
  seasonLabel,
} from '../data/canticos';
import { normalizeText } from '../utils/liturgicalCalendar';
import { useLoadMore } from '../utils/useLoadMore';
import { useSeason } from '../utils/useSeasonTheme';
import FilterPanel from '../components/FilterPanel';
import { LoadMoreButton } from '../components/LoadMore';
import Angel from '../components/anim/Angel';
import { useLocale, useT } from '../i18n';

// Quantos cânticos aparecem antes do botão "Ver mais".
const PAGE_SIZE = 12;

const momentOrder = (c) => massMoments.findIndex((m) => m.id === c.moments[0]);

// Na ordem da Missa: da entrada ao canto final; dentro de cada momento, por título.
const sorted = [...canticos].sort(
  (a, b) => momentOrder(a) - momentOrder(b) || a.title.localeCompare(b.title, 'pt-BR')
);

const matches = (c, { moment, season }) => (!moment || c.moments.includes(moment)) && fitsSeason(c, season);

// Os cartões são funções de renderização (e não componentes com props), como nas outras listas do site.
function cardHead(cantico, t) {
  return (
    <span className="cantico-card-body">
      <span className="cantico-card-moments">{cantico.moments.map((m) => t(momentLabel(m))).join(' · ')}</span>
      <strong className="cantico-card-title" lang={cantico.language}>
        {cantico.title}
      </strong>
      {cantico.subtitle && <span className="cantico-card-subtitle">{cantico.subtitle}</span>}
      <span className="cantico-card-author">{cantico.author}</span>
      <span className="cantico-card-seasons">
        {cantico.seasons.map((s) => (
          <span key={s} className="cantico-season-tag">
            {t(seasonLabel(s))}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Todo cartão abre a página do cântico; o protegido avisa que a letra não está aqui. */
function canticoCard(cantico, t) {
  const withLyrics = hasLyrics(cantico);
  let cta = t('Onde encontrar a letra');
  if (withLyrics) cta = cantico.translation ? t('Letra e tradução') : t('Ler a letra');
  return (
    <Link to={`/home/canticos/${cantico.id}`} className={`cantico-card ${withLyrics ? '' : 'is-protected'}`}>
      {cardHead(cantico, t)}
      <span className="cantico-card-cta">
        <span className="cantico-card-cta-label">
          {!withLyrics && <Lock size={14} aria-hidden="true" />}
          {cta}
        </span>
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}

export default function Canticos() {
  const t = useT('hymns');
  const { locale } = useLocale();
  const { theme } = useSeason();
  const todaySeason = canticoSeasons.some((s) => s.id === seasonFromTheme(theme)) ? seasonFromTheme(theme) : null;

  const [query, setQuery] = useState('');
  // O tempo litúrgico de hoje já vem escolhido; a pessoa pode tirar ou trocar no painel.
  const [filters, setFilters] = useState({ moment: null, season: todaySeason });

  const searched = useMemo(() => {
    const q = normalizeText(query.trim());
    return sorted.filter((c) => normalizeText(`${c.title} ${c.subtitle ?? ''}`).includes(q));
  }, [query]);
  const shown = useMemo(() => searched.filter((c) => matches(c, filters)), [searched, filters]);

  // Com busca, mostra todos os resultados; com filtros, a lista ainda pode ser longa e segue com "Ver mais".
  const { listed, remaining, showMore } = useLoadMore(shown, PAGE_SIZE, { showAll: query.trim() !== '' });

  return (
    <main className="page canticos-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Música sacra')}</span>
          <h1 className="section-title">{t('Cânticos da Missa')}</h1>
        </div>
        <Angel />
      </div>
      <p className="lead">
        {t('Cânticos para cada momento da Missa, da entrada ao canto final, com os tempos do ano em que cabem melhor. Os hinos antigos têm a letra completa e a tradução; os demais trazem o autor e onde encontrar a letra.')}
      </p>
      {locale !== 'pt' && (
        <p className="prayer-accordion-note">
          {t('Os cânticos são do repertório das Missas no Brasil e aparecem no original, em português ou latim.')}
        </p>
      )}

      <div className="search-wrapper" style={{ marginTop: '1.5rem' }}>
        <Search size={16} className="search-icon" />
        <input
          className="search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Buscar pelo título (ex.: Salve Regina, Te Deum)')}
          aria-label={t('Buscar cântico pelo título')}
        />
      </div>

      <FilterPanel
        groups={[
          { id: 'moment', label: t('Momento da Missa'), options: massMoments.map((o) => ({ ...o, label: t(o.label) })) },
          { id: 'season', label: t('Tempo litúrgico'), options: canticoSeasons.map((o) => ({ ...o, label: t(o.label) })) },
        ]}
        values={filters}
        onApply={setFilters}
        countResults={(draft) => searched.filter((c) => matches(c, draft)).length}
      />

      <p className="canticos-count" aria-live="polite">
        {shown.length === 1 ? t('1 cântico') : t('{n} cânticos', { n: shown.length })}
        {filters.season && filters.season === todaySeason && ` ${t('para o tempo de hoje ({tempo})', { tempo: t(seasonLabel(todaySeason)) })}`}
      </p>

      <ul className="card-list canticos-list">
        {listed.map((c, index) => (
          <motion.li
            key={c.id}
            className="cantico-card-item"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min((index % PAGE_SIZE) * 0.03, 0.3) }}
          >
            {canticoCard(c, t)}
          </motion.li>
        ))}
      </ul>

      <LoadMoreButton remaining={remaining} onClick={showMore} label={t('Ver mais cânticos')} />

      {shown.length === 0 && (
        <p className="lead canticos-empty">
          {t('Nenhum cântico encontrado. Tente outro título ou tire um dos filtros.')}
        </p>
      )}

      <aside className="canticos-note">
        <Music size={20} aria-hidden="true" />
        <div>
          <h2>{t('Por que alguns cânticos não têm letra?')}</h2>
          <p>
            {t.rich('A maior parte dos cânticos católicos brasileiros tem autor vivo ou editora com os direitos da obra. Por respeito a eles, publicamos a letra só de textos em domínio público: hinos latinos antigos, cantos gregorianos e salmos em tradução feita aqui. Para os demais, indicamos onde encontrar a letra e a partitura, com links para ouvir e achar a letra. As fontes estão nos <link>créditos</link>.', { link: (c) => <Link to="/creditos">{c}</Link> })}</p>
        </div>
      </aside>
    </main>
  );
}

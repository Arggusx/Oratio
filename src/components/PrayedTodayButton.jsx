import { Link } from '../i18n/router';
import { Check } from 'lucide-react';
import { journey, todayKey, useJourney } from '../utils/journeyStore';
import { useCommunityStats } from '../utils/community';
import { JORNADA_ATIVA } from '../utils/features';
import { useT } from '../i18n';

/** "Marcar terço de hoje": acende o dia no caminho de oração da Jornada. */
export default function PrayedTodayButton({ showLink = false }) {
  const { prayedDays } = useJourney();
  const done = prayedDays.includes(todayKey());
  const stats = useCommunityStats();
  const t = useT('prayers');

  return (
    <div className="journey-mark-row">
      <button
        type="button"
        className={`journey-mark ${done ? 'is-done' : ''}`}
        onClick={journey.togglePrayedToday}
        aria-pressed={done}
      >
        <Check size={16} aria-hidden="true" />
        {done ? t('Terço de hoje marcado') : t('Marcar terço de hoje')}
      </button>
      {stats?.tercoToday > 0 && (
        <Link to="/comunidade" className="community-inline">
          {stats.tercoToday === 1
            ? t('Hoje, {n} pessoa rezou o terço no Oratio', { n: stats.tercoToday })
            : t('Hoje, {n} pessoas rezaram o terço no Oratio', { n: stats.tercoToday })}
        </Link>
      )}
      {JORNADA_ATIVA && showLink && done && (
        <Link to="/jornada" className="journey-mark-link">
          {t('Ver na Jornada')}
        </Link>
      )}
    </div>
  );
}

import { Link, Navigate, useCanonicalParams } from '../i18n/router';
import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import { journey, planDayToday, useJourney } from '../utils/journeyStore';
import { useCommunityStats } from '../utils/community';
import GameIntro from '../components/GameIntro';
import { JORNADA_ATIVA } from '../utils/features';
import { useT } from '../i18n';
import { useNovenas, useSaints } from '../i18n/content';
import Breadcrumb from '../components/Breadcrumb';

/** Nove contas que acendem conforme os dias rezados; a de hoje fica marcada. */
export function NovenaBeads({ plan, size = 'md' }) {
  const t = useT('prayers');
  const today = planDayToday(plan);
  return (
    <ol className={`novena-beads is-${size}`} aria-label={t('{n} de 9 dias rezados', { n: plan?.done.length ?? 0 })}>
      {Array.from({ length: 9 }, (_, i) => {
        const day = i + 1;
        const done = plan?.done.includes(day);
        return (
          <li key={day} className={`novena-bead ${done ? 'is-done' : ''} ${plan && day === today ? 'is-today' : ''}`}>
            <span className="sr-only">
              {done ? t('Dia {n}: rezado', { n: day }) : t('Dia {n}: por rezar', { n: day })}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function NovenaList() {
  const t = useT('prayers');
  const { novenas: plans } = useJourney();
  const novenas = useNovenas();
  return (
    <main className="page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Nove dias de oração')}</span>
          <h1 className="section-title">{t('Novenas')}</h1>
        </div>
      </div>
      <p className="lead">
        {JORNADA_ATIVA
          ? t('Uma novena é a oração feita por nove dias seguidos por uma intenção. Escolha uma, comece hoje e acompanhe o seu progresso na Jornada.')
          : t('Uma novena é a oração feita por nove dias seguidos por uma intenção. Escolha uma, comece hoje e acompanhe o seu progresso aqui, dia a dia.')}
      </p>
      <div className="novena-list">
        {novenas.map((n) => (
          <Link key={n.id} to={`/home/novenas/${n.id}`} className="novena-card">
            <span className="novena-card-text">
              <strong>{n.title}</strong>
              <span>{n.when}</span>
            </span>
            {plans[n.id] ? <NovenaBeads plan={plans[n.id]} size="sm" /> : <ArrowRight size={18} aria-hidden="true" />}
          </Link>
        ))}
      </div>
    </main>
  );
}

function NovenaPage({ novena }) {
  const t = useT('prayers');
  const tc = useT();
  const { novenas: plans } = useJourney();
  const plan = plans[novena.id];
  const today = planDayToday(plan);
  const { getSaint } = useSaints();
  const saint = novena.saint ? getSaint(novena.saint) : null;
  const finished = plan?.done.length === 9;
  const stats = useCommunityStats();
  const together = stats?.novenas[novena.id] ?? 0;

  return (
    <main className="page novena-page">
      <Breadcrumb items={[{ label: tc('Início'), to: '/' }, { label: tc('Novenas'), to: '/home/novenas' }, { label: novena.title }]} />
      <span className="eyebrow">{t('Novena')}</span>
      <h1 className="section-title">{novena.title}</h1>
      <p className="lead">{novena.intro}</p>
      <p className="novena-when">{novena.when}</p>
      {saint && (
        <Link to={`/home/santos/${saint.slug}`} className="prayer-saint-link">
          {t('Conheça {nome}', { nome: saint.name })}
          <ArrowRight size={15} />
        </Link>
      )}

      {together > 0 && (
        <p className="community-inline is-block">
          {together === 1
            ? t('{n} pessoa está fazendo esta novena com você.', { n: together })
            : t('{n} pessoas estão fazendo esta novena com você.', { n: together })}{' '}
          {!plan && t('Comece hoje e reze junto.')}
        </p>
      )}

      <GameIntro
        id="novena"
        steps={[
          t('Toque em "Começar esta novena" no dia em que quiser começar.'),
          t('A cada dia, leia o tema, reze a oração da novena e toque em "Rezei este dia": uma das nove contas acende.'),
          JORNADA_ATIVA
            ? t('Esqueceu um dia? Marque quando rezar; o importante é chegar ao fim. O progresso aparece em Jornada > Missões.')
            : t('Esqueceu um dia? Marque quando rezar; o importante é chegar ao fim. O progresso fica salvo neste aparelho.'),
        ]}
      />

      <section className="novena-progress" aria-label={t('Seu progresso nesta novena')}>
        {plan ? (
          <>
            <NovenaBeads plan={plan} />
            <p>
              {finished
                ? t('Novena concluída. Que Deus atenda o seu pedido!')
                : today >= 1 && today <= 9
                  ? t('{n} de 9 dias rezados · hoje é o {dia}º dia.', { n: plan.done.length, dia: today })
                  : t('{n} de 9 dias rezados.', { n: plan.done.length })}
            </p>
            <button type="button" className="filter-clear-link" onClick={() => journey.stopPlan('novenas', novena.id)}>
              <RotateCcw size={14} aria-hidden="true" />{' '}{t('Recomeçar do zero')}
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={() => journey.startPlan('novenas', novena.id)}>
            <Play size={16} aria-hidden="true" />
            {t('Começar esta novena')}
          </button>
        )}
      </section>

      <section className="novena-prayer">
        <h2 className="saint-section-title">{t('Oração de todos os dias')}</h2>
        <p className="prayer-full-text" lang={novena.prayerPtOnly ? 'pt-BR' : undefined}>{novena.prayer}</p>
        {novena.prayerPtOnly && (
          <p className="prayer-accordion-note">{t('Sem versão tradicional neste idioma: a oração aparece em português.')}</p>
        )}
      </section>

      <ol className="novena-days">
        {novena.days.map(([title, text], i) => {
          const day = i + 1;
          const done = plan?.done.includes(day);
          return (
            <li key={title} className={`novena-day ${done ? 'is-done' : ''} ${plan && day === today ? 'is-today' : ''}`}>
              <span className="novena-day-number">{t('{n}º dia', { n: day })}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              {plan && (
                <button
                  type="button"
                  className={`journey-mark ${done ? 'is-done' : ''}`}
                  onClick={() => journey.togglePlanDay('novenas', novena.id, day)}
                  aria-pressed={done}
                >
                  <Check size={15} aria-hidden="true" />
                  {done ? t('Dia rezado') : t('Rezei este dia')}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}

export default function Novenas() {
  const { id } = useCanonicalParams('/home/novenas/:id');
  const novenas = useNovenas();
  if (!id) return <NovenaList />;
  const novena = novenas.find((n) => n.id === id);
  if (!novena) return <Navigate to="/home/novenas" replace />;
  return <NovenaPage novena={novena} />;
}

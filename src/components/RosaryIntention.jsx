import { Link } from '../i18n/router';
import { ArrowRight, Gift, HandHeart, Heart } from 'lucide-react';
import FilterPanel from './FilterPanel';
import { MAX_INTENTIONS, decadePlan } from '../data/rosaryIntentions';
import { useT } from '../i18n';
import { useRosaryContent } from '../i18n/content';

/**
 * Intenções do terço, atrás de um botão como o dos filtros: a pessoa escolhe uma ou mais
 * (até cinco) e o próprio roteiro muda (oferecimento, pedido de cada dezena e orações finais).
 * Embaixo do botão fica só um resumo de qual intenção acompanha cada dezena.
 */
export default function RosaryIntention({ selected, onChange }) {
  const t = useT('prayers');
  const OPTIONS = useRosaryContent().intentions.map((i) => ({ id: i.id, label: i.short }));
  const plan = decadePlan(selected);

  return (
    <div className="rosary-intention">
      <FilterPanel
        label={t('Intenções')}
        title={t('Rezar por intenções')}
        applyLabel={t('Usar no terço')}
        groups={[
          {
            id: 'intencoes',
            label: t('Por que você quer rezar?'),
            hint: t('Escolha até {n}. Cada intenção acompanha uma ou mais dezenas, e o roteiro do terço muda com ela.', { n: MAX_INTENTIONS }),
            multiple: true,
            max: MAX_INTENTIONS,
            options: OPTIONS,
          },
        ]}
        values={{ intencoes: selected.map((i) => i.id) }}
        onApply={(v) => onChange(v.intencoes)}
      />

      {selected.length > 0 && (
        <div className="rosary-intention-card">
          <h4>{t('Seu terço de hoje')}</h4>
          <ol className="rosary-intention-plan">
            {plan.map((d, i) => (
              <li key={i}>
                <span className="rosary-intention-plan-n">{t('{n}ª dezena', { n: i + 1 })}</span>
                <span>{d.intention.short}</span>
              </li>
            ))}
          </ol>
          <p className="rosary-intention-how">
            {selected.length > 1
              ? t('O oferecimento (passo 2) já traz as suas intenções, cada dezena mostra um pedido sugerido e o último passo termina com a oração de cada santo.')
              : t('O oferecimento (passo 2) já traz a sua intenção, cada dezena mostra um pedido sugerido e o último passo termina com a oração de cada santo.')}
          </p>

          {selected.map((it) => (
            <details key={it.id} className="rosary-intention-details">
              <summary>{t.rich('Dicas para rezar: {short}', { short: it.short })}</summary>
              <p>{it.about}</p>
              <dl className="rosary-intention-tips">
                <div>
                  <dt>
                    <Gift size={15} aria-hidden="true" />
                    {t('Ofereça')}
                  </dt>
                  <dd>{it.tips.offer}</dd>
                </div>
                <div>
                  <dt>
                    <Heart size={15} aria-hidden="true" />
                    {t('Agradeça')}
                  </dt>
                  <dd>{it.tips.thank}</dd>
                </div>
                <div>
                  <dt>
                    <HandHeart size={15} aria-hidden="true" />
                    {t('Peça')}
                  </dt>
                  <dd>{it.tips.ask}</dd>
                </div>
              </dl>
              {it.saintSlug && (
                <Link to={`/home/santos/${it.saintSlug}`} className="mysteries-all-link">
                  {t('Conheça {nome}', { nome: it.saint })}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

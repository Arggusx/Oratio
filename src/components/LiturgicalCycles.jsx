import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { addDays, getLiturgicalCycle } from '../utils/liturgicalCalendar';
import { msg, useDates, useT } from '../i18n';

const CYCLES = [
  {
    id: 'A',
    gospel: msg('Mateus'),
    symbol: msg('o homem'),
    text: msg('Escrito para cristãos vindos do judaísmo, mostra Jesus como o Messias prometido, que cumpre as Escrituras e ensina como o novo Moisés.'),
  },
  {
    id: 'B',
    gospel: msg('Marcos'),
    symbol: msg('o leão'),
    text: msg('O Evangelho mais curto e direto, centrado nas ações de Jesus. Como é breve, no verão do Ano B a Igreja intercala o capítulo 6 de João, o discurso do Pão da Vida.'),
  },
  {
    id: 'C',
    gospel: msg('Lucas'),
    symbol: msg('o touro'),
    text: msg('O Evangelho da misericórdia: traz as parábolas do filho pródigo e do bom samaritano e destaca os pobres, as mulheres e a oração.'),
  },
];

// Os grandes trechos de Mateus que guiam os domingos do Tempo Comum no Ano A.
const MATTHEW_PATH = [
  [msg('Sermão da Montanha'), 'Mt 5–7', msg('as bem-aventuranças, o sal da terra e a luz do mundo, o Pai-Nosso.')],
  [msg('Missão dos apóstolos'), 'Mt 10', msg('Jesus envia os Doze e os prepara para as dificuldades.')],
  [msg('Parábolas do Reino'), 'Mt 13', msg('o semeador, o joio e o trigo, o tesouro escondido e a pérola.')],
  [msg('Vida da comunidade'), 'Mt 18', msg('a correção fraterna e o perdão “setenta vezes sete”.')],
  [msg('Fim dos tempos'), 'Mt 24–25', msg('as virgens prudentes, os talentos e o Juízo Final, lido na Solenidade de Cristo Rei.')],
];


/**
 * Ciclo de leituras em destaque no topo do Calendário: mostra só o ano em curso (ex.: Ano A, Mateus) e,
 * em "Saber mais", explica os três anos, o ciclo dos dias de semana e o roteiro do Evangelho do ano.
 */
export default function LiturgicalCycles() {
  const t = useT('calendar');
  const dates = useDates();
  const dayMonth = (date) => dates.format(date, { day: 'numeric', month: 'long', year: 'numeric' });
  const [open, setOpen] = useState(false);
  const cycle = getLiturgicalCycle();
  const current = CYCLES.find((c) => c.id === cycle.sunday);
  const next = CYCLES[(CYCLES.indexOf(current) + 1) % 3];

  return (
    <section className={`cycles ${open ? 'is-open' : ''}`} aria-labelledby="cycles-title">
      <div className="cycles-current">
        <span className="cycle-letter is-big" aria-hidden="true">{current.id}</span>
        <div className="cycles-current-text">
          <span className="eyebrow">{t('Ciclo de leituras · Ano litúrgico {ano}', { ano: cycle.liturgicalYear })}</span>
          <h2 id="cycles-title">
            {t('Ano {letra}: Evangelho de São {evangelista}', { letra: current.id, evangelista: t(current.gospel) })}
          </h2>
          <p>
            {t('Nos domingos, o Evangelho vem de {evangelista}. Dias de semana: Ano {semana}. Até {data}.', {
              evangelista: t(current.gospel),
              semana: cycle.weekday,
              data: dayMonth(addDays(cycle.nextStart, -1)),
            })}
          </p>
        </div>
        <button
          type="button"
          className="fx-small-btn cycles-more"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="cycles-details"
        >
          {open ? t('Mostrar menos') : t('Saber mais')}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div id="cycles-details" className="cycles-details">
          <p>
            {t('Para que os fiéis ouçam a maior parte da Bíblia, as leituras dos domingos seguem um ciclo de três anos, cada um guiado por um Evangelho. João aparece todos os anos, sobretudo na Quaresma e no Tempo Pascal. O ano litúrgico começa no 1º Domingo do Advento e leva o número do ano civil em que termina.')}
          </p>

          <div className="cycles-grid">
            {CYCLES.map((c) => (
              <article key={c.id} className={`cycle-card ${c.id === current.id ? 'is-current' : ''}`}>
                <span className="cycle-letter" aria-hidden="true">{c.id}</span>
                <div>
                  <h3>
                    {t('Ano {letra}', { letra: c.id })} · {t(c.gospel)}
                    {c.id === current.id && <span className="cycle-badge">{t('Este ano')}</span>}
                    {c.id === next.id && <span className="cycle-badge is-next">{t('Próximo')}</span>}
                  </h3>
                  <p>{t(c.text)}</p>
                  <small>{t('Símbolo do evangelista: {simbolo}', { simbolo: t(c.symbol) })}</small>
                </div>
              </article>
            ))}
          </div>

          <p>
            {t.rich('<b>Dias de semana:</b> a primeira leitura segue outro ciclo, de dois anos: Ano I nos anos ímpares e Ano II nos pares. O Evangelho dos dias de semana é o mesmo todos os anos. O ano litúrgico {ano} começou em {inicio}; em {proximo}, 1º Domingo do Advento, começa o Ano {letra}, com {evangelista}.', {
              b: (c) => <strong>{c}</strong>,
              ano: cycle.liturgicalYear,
              inicio: dayMonth(cycle.start),
              proximo: dayMonth(cycle.nextStart),
              letra: next.id,
              evangelista: t(next.gospel),
            })}
          </p>

          {current.id === 'A' && (
            <div className="cycles-matthew">
              <h3>{t('O caminho de Mateus nos domingos do Tempo Comum')}</h3>
              <p>
                {t('No Ano A, o Evangelho de Mateus é lido quase em sequência, domingo após domingo. Ele se organiza em cinco grandes discursos de Jesus, que formam o roteiro do ano:')}
              </p>
              <ol>
                {MATTHEW_PATH.map(([title, ref, text]) => (
                  <li key={ref}>
                    <strong>{t(title)}</strong> <span className="cycles-ref">({ref})</span>: {t(text)}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

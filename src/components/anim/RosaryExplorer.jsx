import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import RosaryCheck from '../RosaryCheck';
import useSessionState from '../../utils/useSessionState';
import { rosaryLoop, rosaryPendant } from '../../utils/rosaryShape';
import { ORDINAL_WORDS } from '../../data/rosaryData';
import { useRosaryContent } from '../../i18n/content';
import { msg, useT } from '../../i18n';

/**
 * Terço interativo do passo a passo: o terço se monta ao aparecer; tocar numa parte mostra,
 * ao lado, o que rezar nela, já com o texto da oração (sem precisar rolar até a lista).
 * Cada passo tem uma caixinha opcional "Rezei este passo" para não perder o fio. "Anterior" e "Próximo" percorrem o terço na ordem da oração.
 *
 * No passo das dezenas, o próprio desenho vira o contador: a pessoa reza dezena por dezena,
 * com o mistério e a Ave-Maria (com a cláusula) ao lado, e as contas acendem uma a uma.
 *
 * Passos do terço tradicional → partes:
 *   0–2 cruz (Sinal da Cruz, oferecimento, Creio) · 3 conta grande (Pai-Nosso)
 *   4 três contas pequenas · 5 conta grande (Glória) · 6 as dezenas · 7 a medalha (Salve-Rainha)
 */
const CX = 120;
const PART_OF_STEP = ['cruz', 'cruz', 'cruz', 'pai', 'aves', 'gloria', 'dezenas', 'medalha'];
const DECADES_STEP = PART_OF_STEP.indexOf('dezenas');
const AVES = 10;

const MYSTERY_ADJECTIVE = { gozosos: msg('gozoso'), luminosos: msg('luminoso'), dolorosos: msg('doloroso'), gloriosos: msg('glorioso') };
/** "1º Mistério: A Anunciação" → "A Anunciação". */
const shortName = (name) => name.split(': ').slice(1).join(': ') || name;
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export default function RosaryExplorer({
  steps,
  activeIndex,
  onOpenStep,
  mysteryKey,
  mystery,
  done,
  onSetDone,
  decadePlan,
}) {
  const t = useT('prayers');
  const { FATIMA_PRAYER, GLORY_BE, OUR_FATHER } = useRosaryContent();
  // Onde a pessoa parou (passo, dezena e Ave-Maria): continua ao voltar para a página,
  // enquanto a aba estiver aberta.
  const [picked, setPicked] = useSessionState('oratio:terco-passo', null);
  const [assembled, setAssembled] = useState(false);
  const [decade, setDecade] = useSessionState('oratio:terco-dezena', 0); // 0 a 4
  const [aves, setAves] = useSessionState('oratio:terco-aves', 0); // Ave-Marias rezadas na dezena atual
  const [progressOf, setProgressOf] = useSessionState('oratio:terco-dezenas-de', mysteryKey);

  useEffect(() => {
    const t = setTimeout(() => setAssembled(true), 400);
    return () => clearTimeout(t);
  }, []);

  // Trocou o grupo de mistérios: recomeça as dezenas (voltar à página com o mesmo grupo não recomeça).
  useEffect(() => {
    if (progressOf === mysteryKey) return;
    setProgressOf(mysteryKey);
    setDecade(0);
    setAves(0);
  }, [mysteryKey, progressOf, setProgressOf, setDecade, setAves]);

  const { loop, pendant } = useMemo(() => {
    const shape = rosaryLoop({ cx: CX, top: 14, bottom: 206, width: 176, gap: 15 });
    // Posição de cada conta pequena dentro da sua dezena (0 a 9), para acender na ordem.
    const seen = {};
    const beads = shape.beads.map((b) => {
      if (b.large) return b;
      seen[b.decade] = (seen[b.decade] ?? 0) + 1;
      return { ...b, ave: seen[b.decade] - 1 };
    });
    return { loop: { ...shape, beads }, pendant: rosaryPendant({ cx: CX, top: 214, step: 16 }) };
  }, []);

  // Sem escolha no terço, acompanha o passo aberto na lista (ou começa pela cruz).
  const current = picked ?? Math.max(activeIndex, 0);
  const step = steps[current];
  const currentPart = PART_OF_STEP[current];
  const praying = current === DECADES_STEP && Boolean(mystery);
  const partDone = (part) => PART_OF_STEP.slice(0, current + 1).includes(part);
  // Rezando as dezenas, cada conta do laço mostra o próprio estado; o grupo não fica todo aceso.
  const cls = (part) =>
    praying && part === 'dezenas'
      ? 'rosary-x-part is-praying'
      : `rosary-x-part ${partDone(part) ? 'is-done' : ''} ${currentPart === part ? 'is-current' : ''}`;
  const pick = (part) => setPicked(PART_OF_STEP.indexOf(part));

  // Toque no laço: marca a conta mais próxima do dedo (as contas são pequenas demais para
  // acertar uma por uma). Conta pequena: as Ave-Marias até ela ficam rezadas; tocar de novo
  // na última acesa desmarca só ela. Conta grande: começo da dezena (Pai-Nosso).
  const svgRef = useRef(null);
  const pickBead = (event) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!ctm) return pick('dezenas');
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
    const bead = loop.beads.reduce((best, b) =>
      Math.hypot(b.x - point.x, b.y - point.y) < Math.hypot(best.x - point.x, best.y - point.y) ? b : best,
    );
    setPicked(DECADES_STEP);
    setDecade(bead.decade);
    if (bead.large) setAves(0);
    else {
      const target = bead.ave + 1;
      setAves(praying && decade === bead.decade && aves === target ? bead.ave : target);
    }
  };

  const beadCls = (b) => {
    if (!praying) return 'rosary-x-bead';
    const lit = b.decade < decade || (b.decade === decade && (b.large ? true : b.ave < aves));
    return `rosary-x-bead ${lit ? 'is-lit' : ''} ${b.decade === decade ? 'is-this-decade' : ''}`;
  };

  const p = Object.fromEntries(pendant.beads.map((b) => [b.id, b]));

  // Avança uma Ave-Maria; completa a dezena e passa para a próxima; depois da quinta, vai ao encerramento.
  const nextAve = () => {
    if (aves < AVES) setAves(aves + 1);
    else if (decade < 4) {
      setDecade(decade + 1);
      setAves(0);
    } else {
      // Terminou as cinco dezenas: o passo das dezenas fica marcado sozinho.
      onSetDone?.(steps[DECADES_STEP].id, true);
      setPicked(DECADES_STEP + 1);
    }
  };

  const prevAve = () => {
    if (aves > 0) setAves(aves - 1);
    else if (decade > 0) {
      setDecade(decade - 1);
      setAves(AVES);
    } else setPicked(DECADES_STEP - 1);
  };

  const m = praying ? mystery.mysteries[decade] : null;
  const nextLabel = aves < AVES ? t('Rezei a Ave-Maria') : decade < 4 ? t('Próxima dezena') : t('Ir para o encerramento');

  return (
    <section className="rosary-x" aria-label={t('Terço interativo')} style={mystery ? { '--accent': mystery.color } : undefined}>
      <div className={`rosary-x-figure fx-assembly ${assembled ? '' : 'is-exploded'}`}>
        <svg ref={svgRef} viewBox="0 0 240 320" role="group" aria-label={t('Toque numa parte do terço')}>
          <path className="rosary-x-string" d={`M${CX} ${loop.medal.y + 10}V${pendant.cross.y}`} />

          {/* dezenas: a área de toque é uma faixa larga e invisível ao longo do laço; o toque vale para a conta mais próxima */}
          <g className={`${cls('dezenas')} fx-part`} style={{ '--dx': '0px', '--dy': '-36px', '--i': 5 }} onClick={pickBead}>
            <path className="rosary-x-hit-stroke" d={loop.d} />
            <path className="rosary-x-string" d={loop.d} />
            {loop.beads.map((b) => (
              <circle key={b.order} className={beadCls(b)} cx={b.x} cy={b.y} r={b.large ? 6.2 : 4} />
            ))}
          </g>

          <g className={`${cls('medalha')} fx-part`} style={{ '--dx': '0px', '--dy': '26px', '--i': 4 }} onClick={() => pick('medalha')}>
            <circle className="rosary-x-hit" cx={CX} cy={loop.medal.y + 2} r="15" />
            <circle className="rosary-x-medal" cx={CX} cy={loop.medal.y + 2} r="9.5" />
            <path className="rosary-x-mark" d={`M${CX} ${loop.medal.y - 3}v10M${CX - 4} ${loop.medal.y + 1}h8`} />
          </g>

          <g className={`${cls('gloria')} fx-part`} style={{ '--dx': '-60px', '--dy': '-6px', '--i': 3 }} onClick={() => pick('gloria')}>
            {/* As áreas de toque do pingente se dividem no meio do caminho entre as contas, sem sobrepor. */}
            <rect className="rosary-x-hit" x={CX - 12} y={p.gloria.y - 10} width="24" height={(p['ave-1'].y + p.gloria.y) / 2 - (p.gloria.y - 10)} rx="8" />
            <circle className="rosary-x-bead" cx={CX} cy={p.gloria.y} r="6.2" />
          </g>

          <g className={`${cls('aves')} fx-part`} style={{ '--dx': '60px', '--dy': '14px', '--i': 2 }} onClick={() => pick('aves')}>
            <rect
              className="rosary-x-hit"
              x={CX - 12}
              y={(p['ave-1'].y + p.gloria.y) / 2}
              width="24"
              height={(p.pai.y + p['ave-3'].y) / 2 - (p['ave-1'].y + p.gloria.y) / 2}
            />
            {['ave-1', 'ave-2', 'ave-3'].map((id) => (
              <circle key={id} className="rosary-x-bead" cx={CX} cy={p[id].y} r="4" />
            ))}
          </g>

          <g className={`${cls('pai')} fx-part`} style={{ '--dx': '-60px', '--dy': '16px', '--i': 1 }} onClick={() => pick('pai')}>
            <rect
              className="rosary-x-hit"
              x={CX - 12}
              y={(p.pai.y + p['ave-3'].y) / 2}
              width="24"
              height={pendant.cross.y - 6 - (p.pai.y + p['ave-3'].y) / 2}
            />
            <circle className="rosary-x-bead" cx={CX} cy={p.pai.y} r="6.2" />
          </g>

          <g className={`${cls('cruz')} fx-part`} style={{ '--dx': '0px', '--dy': '40px', '--i': 0 }} onClick={() => pick('cruz')}>
            <rect className="rosary-x-hit" x={CX - 18} y={pendant.cross.y - 6} width="36" height="48" rx="6" />
            <path className="rosary-x-cross" d={`M${CX} ${pendant.cross.y}v36M${CX - 12} ${pendant.cross.y + 11}h24`} />
          </g>
        </svg>
      </div>

      <div className="rosary-x-info" aria-live="polite">
        <span className="rosary-x-count">
          {t('Passo {n} de {total}', { n: current + 1, total: steps.length })}
          {praying && ` · ${t('{n}ª dezena de 5', { n: decade + 1 })}`}
        </span>

        {praying ? (
          <div className="rosary-x-decade">
            <div className="rosary-x-decades" aria-hidden="true">
              {mystery.mysteries.map((item, i) => (
                <span key={item.id} className={i < decade ? 'done' : i === decade ? 'current' : ''} />
              ))}
            </div>
            <span className="rosary-x-kicker">
              {capitalize(t('{ordinal} mistério {tipo}', { ordinal: t(ORDINAL_WORDS[decade]), tipo: t(MYSTERY_ADJECTIVE[mysteryKey]) }))}
            </span>
            <h4>{shortName(m.name)}</h4>
            {/* No começo de cada dezena, o anúncio do mistério como se diz em voz alta. */}
            {aves === 0 ? (
              <blockquote className="rosary-x-announcement">
                <span className="rosary-x-announcement-label">{t('Anuncie:')}</span>
                {t('“No {ordinal} mistério {tipo}, contemplamos {texto}”', {
                  ordinal: t(ORDINAL_WORDS[decade]),
                  tipo: t(MYSTERY_ADJECTIVE[mysteryKey]),
                  texto: lowerFirst(m.text),
                })}
              </blockquote>
            ) : (
              <p className="rosary-x-meditation">{m.text}</p>
            )}

            <p className="rosary-x-prayer">
              {aves === 0 ? (
                <>
                  <span className="rosary-x-instruction">
                    {t('Faça o seu pedido para esta dezena e reze o Pai-Nosso na conta grande:')}
                  </span>
                  {decadePlan?.[decade] && (
                    <span className="rosary-x-hint-intention">
                      <strong>{t('Intenção desta dezena: {intencao}.', { intencao: decadePlan[decade].intention.short })}</strong>{' '}
                      {decadePlan[decade].hint}
                    </span>
                  )}
                  {OUR_FATHER}
                </>
              ) : aves < AVES ? (
                <>
                  {t('Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus,')}
                  <span className="rosary-x-clause">{m.clause}</span>
                  {t('Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.')}
                </>
              ) : (
                <>
                  <span className="rosary-x-instruction">{t('Dezena completa. Reze o Glória ao Pai e a Jaculatória de Fátima:')}</span>
                  {GLORY_BE}
                  <br />
                  <br />
                  {FATIMA_PRAYER}
                </>
              )}
            </p>

            <div className="rosary-x-counter">
              <strong>{aves}</strong>
              <span>{t('de 10 Ave-Marias')}</span>
            </div>

            <div className="rosary-x-actions">
              <button type="button" className="fx-small-btn" onClick={prevAve}>
                <ChevronLeft size={16} aria-hidden="true" />
                {t('Voltar')}
              </button>
              <button type="button" className="rosary-x-open rosary-x-next" onClick={nextAve}>
                {nextLabel}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            {onSetDone && <RosaryCheck checked={done?.has(step.id) ?? false} onChange={(v) => onSetDone(step.id, v)} />}
            <button type="button" className="rosary-x-link" onClick={() => onOpenStep(step.id)}>
              <BookOpen size={15} aria-hidden="true" />
              {t('Ver o roteiro completo das dezenas')}
            </button>
          </div>
        ) : (
          <>
            <span className="rosary-x-tags">
              <span className="bead-tag">{step.bead}</span>
              {step.beadBadge && <span className="action-tag">{step.beadBadge}</span>}
            </span>
            <h4>{step.action}</h4>
            <p>{step.summary}</p>
            {step.prayerText && <p className="rosary-x-prayer rosary-x-prayer-text">{step.prayerText}</p>}
            {onSetDone && <RosaryCheck checked={done?.has(step.id) ?? false} onChange={(v) => onSetDone(step.id, v)} />}

            <div className="rosary-x-actions">
              <button type="button" className="fx-small-btn" onClick={() => setPicked(Math.max(current - 1, 0))} disabled={current === 0}>
                <ChevronLeft size={16} aria-hidden="true" />
                {t('Anterior')}
              </button>
              <button
                type="button"
                className="fx-small-btn"
                onClick={() => setPicked(Math.min(current + 1, steps.length - 1))}
                disabled={current === steps.length - 1}
              >
                {t('Próximo')}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="rosary-x-hint">
              {current === DECADES_STEP - 1
                ? t('No próximo passo você reza as dezenas aqui mesmo, conta por conta.')
                : t('Toque numa parte do terço para ver o que rezar nela.')}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

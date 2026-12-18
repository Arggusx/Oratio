import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link, Navigate, useNavigate } from '../i18n/router';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import GameIntro from '../components/GameIntro';
import { DIFFICULTY_LABEL, LEVELS, QUIZ_TOPICS, buildRound, rememberRound } from '../data/quizBank';
import { getTrail, trailStops } from '../data/trails';
import { journey, useJourney } from '../utils/journeyStore';
import { JORNADA_ATIVA } from '../utils/features';
import { msg, useT } from '../i18n';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** Uma partida: pergunta por pergunta, com a explicação logo depois de responder e a revisão no fim. */
function QuizRound({ round, color, pass, onRestart, onPassed, exitTo, exitLabel, nextAction }) {
  const t = useT('quiz');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const finished = answers.length === round.length && picked === null;
  const correct = answers.filter((a) => a.right).length;
  const q = round[index];

  const choose = (i) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers([...answers, { q, picked: i, right: i === q.answer }]);
  };

  const next = () => {
    if (index + 1 < round.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    setPicked(null);
    // O resultado é mais curto que a última pergunta: volta ao topo para não abrir no meio (ou abaixo) dele.
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const total = answers.filter((a) => a.right).length;
    if (pass === undefined || total >= pass) onPassed?.(total);
  };

  if (finished) {
    const passed = pass === undefined || correct >= pass;
    const wrong = answers.filter((a) => !a.right);
    return (
      <section className="quiz-result" style={{ '--trail': color }}>
        <div className="quiz-score">
          <strong>
            {correct}/{round.length}
          </strong>
          <span>
            {pass === undefined
              ? t('acertos')
              : passed
                ? t('Concluído! A próxima parada do caminho abriu.')
                : t('Para seguir no caminho, acerte pelo menos {n}. Tente de novo: vêm outras perguntas sorteadas.', { n: pass })}
          </span>
        </div>

        {wrong.length > 0 && (
          <div className="quiz-review">
            <h2>{t('Para revisar')}</h2>
            <ul>
              {wrong.map((a) => (
                <li key={a.q.q}>
                  <strong>{a.q.q}</strong>
                  <span className="quiz-review-answer">{t('Resposta: {resposta}', { resposta: a.q.a })}</span>
                  <span>{a.q.why}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="quiz-result-actions">
          {passed && nextAction}
          <button type="button" className={passed ? 'fx-small-btn' : 'btn'} onClick={onRestart}>
            <RotateCcw size={15} aria-hidden="true" />{' '}{t('Jogar de novo')}
          </button>
          <Link to={exitTo} className="fx-small-btn">
            <ArrowLeft size={15} aria-hidden="true" /> {exitLabel}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="quiz-game" style={{ '--trail': color }} aria-live="polite">
      <div className="quiz-progress" aria-hidden="true">
        {round.map((_, i) => (
          <span
            key={i}
            className={
              i < answers.length ? (answers[i].right ? 'is-right' : 'is-wrong') : i === index ? 'is-now' : ''
            }
          />
        ))}
      </div>
      <p className="quiz-count">
        {t('Pergunta {n} de {total}', { n: index + 1, total: round.length })} · {t(DIFFICULTY_LABEL[q.level])}
      </p>
      <h2 className="quiz-question">{q.q}</h2>

      <div className="quiz-options">
        {q.options.map((option, i) => {
          const state = picked === null ? '' : i === q.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-dim';
          return (
            <button
              key={option}
              type="button"
              className={`quiz-option ${state}`}
              onClick={() => choose(i)}
              disabled={picked !== null}
            >
              <span className="quiz-letter" aria-hidden="true">
                {LETTERS[i]}
              </span>
              <span>{option}</span>
              {state === 'is-right' && <CheckCircle2 size={18} aria-hidden="true" />}
              {state === 'is-wrong' && <XCircle size={18} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={`quiz-why ${picked === q.answer ? 'is-right' : 'is-wrong'}`} role="status">
          <strong>{picked === q.answer ? t('Isso mesmo!') : t('Quase. A resposta é: {resposta}.', { resposta: q.a })}</strong>
          <p>{q.why}</p>
          <button type="button" className="btn quiz-next" onClick={next}>
            {index + 1 < round.length ? t('Próxima pergunta') : t('Ver resultado')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

/**
 * Uma parada de quiz dentro de uma trilha: perguntas do assunto da ilha, no nível daquela parada.
 * Só abre quando a parada anterior do caminho foi concluída.
 */
function TrailQuizPage({ trail, level }) {
  const t = useT('quiz');
  const navigate = useNavigate();
  const { trails: plans, quizLevels } = useJourney();
  const [seed, setSeed] = useState(0);
  const memory = `${trail.id}:${level.id}`;
  const round = useMemo(
    () => buildRound({ topic: trail.quizTopic, levels: level.levels, size: level.size, memory }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trail.id, level.id, seed]
  );
  // As perguntas da partida que sai da tela ficam para o fim do próximo sorteio: ao jogar de novo (antes de sortear)
  // e ao sair da página (no efeito abaixo).
  useEffect(() => () => rememberRound(memory, round), [memory, round]);
  const restart = () => {
    rememberRound(memory, round);
    setSeed(seed + 1);
  };

  // A parada anterior no caminho precisa estar concluída.
  const stops = trailStops(trail);
  const position = stops.findIndex((st) => st.kind === 'quiz' && st.level === level.id);
  const before = stops[position - 1];
  const passed = quizLevels[trail.id] ?? [];
  const lessonsDone = plans[trail.id]?.done ?? [];
  const unlocked =
    !before || (before.kind === 'lesson' ? lessonsDone.includes(before.day) : passed.includes(before.level));
  if (!unlocked) return <Navigate to={`/home/trilhas/${trail.id}`} replace />;

  return (
    <main className="page quiz-page" style={{ '--trail': trail.color }}>
      <header className="trail-head">
        <div>
          <span className="eyebrow">{trail.title}</span>
          <h1>{level.title}</h1>
        </div>
        <Link to={`/home/trilhas/${trail.id}`} className="fx-small-btn">
          <ArrowLeft size={16} aria-hidden="true" />{' '}{t('Ilha')}
        </Link>
      </header>
      <GameIntro
        id="quiz"
        steps={[
          t('Depois do estudo da ilha, o caminho tem cinco quizzes, cada um mais difícil que o anterior, até o desafio final.'),
          t('Cada pergunta tem cinco alternativas. Depois de responder, aparece a explicação, acertando ou não.'),
          t('Para seguir no caminho, acerte pelo menos {n} de {total} neste quiz.', { n: level.pass, total: level.size }),
          t('Errou? É só jogar de novo: o quiz sorteia outras perguntas do banco da ilha, e nada se perde.'),
        ]}
      />
      <QuizRound
        key={seed}
        round={round}
        color={trail.color}
        pass={level.pass}
        onPassed={() => journey.passQuizLevel(trail.id, level.id)}
        onRestart={restart}
        exitTo={`/home/trilhas/${trail.id}`}
        exitLabel={t('Voltar à ilha')}
        nextAction={
          <button type="button" className="btn" onClick={() => navigate(`/home/trilhas/${trail.id}`)}>
            {t('Continuar o caminho')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        }
      />
    </main>
  );
}

const DIFFICULTIES = [
  { id: 'misto', label: msg('Misto') },
  { id: 1, label: msg('Fácil') },
  { id: 2, label: msg('Médio') },
  { id: 3, label: msg('Difícil') },
  { id: 4, label: msg('Muito difícil') },
];

/** Desafio aleatório: a pessoa escolhe os assuntos, a dificuldade e o tamanho da partida. */
function RandomQuizPage() {
  const t = useT('quiz');
  const [topics, setTopics] = useState([]);
  const [difficulty, setDifficulty] = useState('misto');
  const [size, setSize] = useState(10);
  const [round, setRound] = useState(null);
  const [seed, setSeed] = useState(0);

  const start = () => {
    const chosen = topics.length ? topics : QUIZ_TOPICS.map((t) => t.id);
    const parts = chosen.flatMap((topic) =>
      buildRound({ topic, level: difficulty === 'misto' ? null : difficulty, size: 99 })
    );
    // Embaralha as perguntas de todos os assuntos juntos e corta no tamanho escolhido.
    const mixed = parts.sort(() => Math.random() - 0.5).slice(0, size);
    setRound(mixed);
    setSeed(seed + 1);
  };

  const toggleTopic = (id) => setTopics((list) => (list.includes(id) ? list.filter((t) => t !== id) : [...list, id]));

  return (
    <main className="page quiz-page" style={{ '--trail': '#B84A13' }}>
      {/* Sem a Jornada, o caminho de volta é o botão "Ilhas", logo abaixo. */}
      {JORNADA_ATIVA && (
        <Link to="/jornada" className="saint-back-link page-back-link">
          <ChevronLeft size={16} aria-hidden="true" />
          {t('Jornada')}
        </Link>
      )}
      <header className="trail-head">
        <div>
          <span className="eyebrow">{t('Quiz')}</span>
          <h1>{t('Desafio aleatório')}</h1>
        </div>
        <Link to="/home/trilhas" className="fx-small-btn">
          <ArrowLeft size={16} aria-hidden="true" />{' '}{t('Ilhas')}
        </Link>
      </header>

      {round ? (
        <QuizRound
          key={seed}
          round={round}
          color="#B84A13"
          onRestart={start}
          exitTo="/home/quiz/aleatorio"
          exitLabel={t('Mudar a partida')}
          nextAction={null}
        />
      ) : (
        <section className="quiz-setup">
          <GameIntro
            id="quiz-aleatorio"
            steps={[
              t('Escolha um ou mais assuntos, ou deixe nenhum marcado para misturar todos.'),
              t('Escolha a dificuldade e quantas perguntas quer responder.'),
              t('As perguntas e as alternativas vêm sorteadas a cada partida. No fim, você revisa o que errou.'),
            ]}
          />
          <fieldset className="filter-group">
            <legend>{t('Assuntos')}</legend>
            <div className="filter-group-options">
              {QUIZ_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className={`intention-chip ${topics.includes(topic.id) ? 'active' : ''}`}
                  aria-pressed={topics.includes(topic.id)}
                  onClick={() => toggleTopic(topic.id)}
                >
                  {t(topic.label)}
                </button>
              ))}
            </div>
            <small className="quiz-setup-note">{topics.length ? t('{n} escolhido(s)', { n: topics.length }) : t('Todos os assuntos')}</small>
          </fieldset>
          <fieldset className="filter-group">
            <legend>{t('Dificuldade')}</legend>
            <div className="filter-group-options">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`intention-chip ${difficulty === d.id ? 'active' : ''}`}
                  aria-pressed={difficulty === d.id}
                  onClick={() => setDifficulty(d.id)}
                >
                  {t(d.label)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="filter-group">
            <legend>{t('Perguntas')}</legend>
            <div className="filter-group-options">
              {[5, 10, 15].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`intention-chip ${size === n ? 'active' : ''}`}
                  aria-pressed={size === n}
                  onClick={() => setSize(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="button" className="btn quiz-start" onClick={start}>
            <Shuffle size={16} aria-hidden="true" />{' '}{t('Começar')}
          </button>
        </section>
      )}
    </main>
  );
}

/** Rotas do quiz: /home/trilhas/:id/quiz/:level (parada de quiz numa ilha) e /home/quiz/aleatorio. */
export default function Quiz() {
  const { id, level: levelId } = useParams();
  if (!id) return <RandomQuizPage />;
  const trail = getTrail(id);
  const level = LEVELS.find((l) => String(l.id) === levelId);
  if (!trail || !level) return <Navigate to="/home/trilhas" replace />;
  return <TrailQuizPage trail={trail} level={level} />;
}

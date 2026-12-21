import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin } from 'lucide-react';
import { MARIAN_TYPES } from '../data/marianTitles';
import { useMarianTitles } from '../i18n/content';
import { marianImages } from '../data/imageCredits';
import ImageCredit from './ImageCredit';
import { LoadMoreButton } from './LoadMore';
import { useLoadMore } from '../utils/useLoadMore';
import { msg, useT } from '../i18n';

const ALL = 'todos';
const PAGE_SIZE = 6;

const TYPE_HELP = {
  dogma: msg('verdades sobre Maria que a Igreja proclamou solenemente e todo católico professa'),
  aparicao: msg('lugares onde ela se manifestou e a Igreja reconheceu'),
  devocao: msg('momentos da sua vida ou formas como o povo experimenta o seu cuidado'),
};

/** "Uma só Maria, muitos títulos": explica que os títulos são da mesma Mãe de Jesus. */
export default function MarianTitles() {
  const t = useT('faith');
  const [type, setType] = useState(ALL);
  const marianTitles = useMarianTitles();

  const shown = useMemo(() => marianTitles.filter((m) => type === ALL || m.type === type), [type, marianTitles]);
  const { listed, remaining, showMore } = useLoadMore(shown, PAGE_SIZE, { showAll: type !== ALL });

  return (
    <section className="miracles-section" aria-labelledby="marian-title">
      <header className="miracles-intro">
        <h2 id="marian-title" className="mass-intro-title">{t('Uma só Maria, muitos títulos')}</h2>
        <p>
          {t('Nossa Senhora Aparecida, de Fátima, de Lourdes, das Graças… não são várias “Marias”: é sempre a mesma Maria de Nazaré, a Mãe de Jesus. Cada título destaca um aspecto da sua vida e da sua missão, lembra um lugar onde ela se manifestou ou expressa como um povo sente a sua proteção.')}
        </p>
        <p>
          {t('Por isso as imagens são tão diferentes: o rosto, a cor da pele e as roupas acompanham a cultura de cada lugar e a forma como ela se apresentou. Em Guadalupe ela aparece com traços mestiços; a imagem de Aparecida é escura; em Lourdes, veste branco e azul. Mudam os títulos e as imagens, mas a pessoa é uma só.')}
        </p>
      </header>

      <ul className="marian-types">
        {Object.entries(MARIAN_TYPES).map(([id, label]) => (
          <li key={id}>
            <span className={`marian-type-tag is-${id}`}>{t(label)}</span>
            {t(TYPE_HELP[id])}
          </li>
        ))}
      </ul>

      <div className="miracles-filter" role="group" aria-label={t('Tipo de título')}>
        <span className="miracles-filter-label">{t('Mostrar')}</span>
        <div className="miracles-filter-list">
          {[[ALL, t('Todos ({n})', { n: marianTitles.length })], ...Object.entries(MARIAN_TYPES).map(([id, label]) => [id, t(label)])].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`category ${type === id ? 'active' : ''}`}
              aria-pressed={type === id}
              onClick={() => setType(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="miracles-grid">
        {listed.map((title, index) => (
          <motion.article
            key={title.id}
            className={`miracle-card ${marianImages[title.id] ? 'has-image' : ''}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min((index % PAGE_SIZE) * 0.03, 0.3) }}
          >
            {marianImages[title.id] && (
              <img
                className="marian-card-image"
                src={marianImages[title.id].src}
                width={marianImages[title.id].width}
                height={marianImages[title.id].height}
                alt={t('Imagem de {nome}', { nome: title.title })}
                loading="lazy"
                decoding="async"
                style={marianImages[title.id].position ? { objectPosition: marianImages[title.id].position } : undefined}
              />
            )}
            <div className="miracle-card-top">
              <span className={`marian-type-tag is-${title.type}`}>{t(MARIAN_TYPES[title.type])}</span>
            </div>
            <h3>{title.title}</h3>
            <p className="miracle-summary">{title.text}</p>
            <div className="marian-meta">
              {title.feast && (
                <p className="miracle-where">
                  <CalendarDays size={14} aria-hidden="true" />
                  <span>{title.feast}</span>
                </p>
              )}
              <p className="miracle-where">
                <MapPin size={14} aria-hidden="true" />
                <span>{title.origin}</span>
              </p>
            </div>
            <ImageCredit image={marianImages[title.id]} />
          </motion.article>
        ))}
      </div>

      <LoadMoreButton remaining={remaining} onClick={showMore} label={t('Ver mais títulos')} />

      <footer className="miracles-footer">
        <p>
          {t('A Igreja honra Maria com uma veneração especial, mas a adoração é devida somente a Deus. Todo título de Nossa Senhora aponta para Jesus: como em Caná, ela continua dizendo “Fazei tudo o que ele vos disser” (Jo 2,5).')}
        </p>
      </footer>
    </section>
  );
}

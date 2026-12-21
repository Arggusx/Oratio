import { motion } from 'framer-motion';
import FlipCard from './anim/FlipCard';
import { useSymbols } from '../i18n/content';
import { LoadMoreButton } from './LoadMore';
import { useLoadMore } from '../utils/useLoadMore';
import { useT } from '../i18n';

const PAGE_SIZE = 6;

export default function SymbolsSection() {
  const t = useT('faith');
  const symbols = useSymbols();
  const { listed, remaining, showMore } = useLoadMore(symbols, PAGE_SIZE);

  return (
    <section className="symbols-section">
      <header className="mass-intro">
        <h2 className="mass-intro-title">{t('Símbolos cristãos')}</h2>
        <p>
          {t('Desde os primeiros séculos, os cristãos usam sinais para expressar a fé. Conheça o significado dos símbolos que encontramos nas igrejas, nas orações e na arte cristã.')}
        </p>
      </header>

      <div className="symbols-grid">
        {listed.map((s, index) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min((index % PAGE_SIZE) * 0.04, 0.4) }}
          >
            {/* Cartão que vira: imagem e nome na frente, significado no verso */}
            <FlipCard
              className="symbol-flip"
              front={
                <>
                  <img src={s.image} alt="" loading="lazy" />
                  <strong>{s.name}</strong>
                  <small>{t('Toque para ver o significado')}</small>
                </>
              }
              back={
                <>
                  <strong>{s.name}</strong>
                  <span className="symbol-flip-text">{s.text}</span>
                  {s.extra && <span className="symbol-extra">{s.extra}</span>}
                  {s.ref && (
                    <span className="symbol-ref">
                      “{s.ref.quote}” <cite>({s.ref.cite})</cite>
                    </span>
                  )}
                </>
              }
            />
          </motion.div>
        ))}
      </div>

      <LoadMoreButton remaining={remaining} onClick={showMore} label={t('Ver mais símbolos')} />
    </section>
  );
}

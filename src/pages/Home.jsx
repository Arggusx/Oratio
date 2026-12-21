import { Link } from '../i18n/router';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import DailyReading3Blocks from '../components/DailyReading3Blocks';
import Dove from '../components/anim/Dove';
import TwinkleCrosses from '../components/anim/TwinkleCrosses';
import LogoDraw from '../components/anim/LogoDraw';
import HandwritingText from '../components/anim/HandwritingText';
import PrayerNow from '../components/anim/PrayerNow';
import SeasonOrnament from '../components/anim/SeasonOrnament';
import SeasonPhotoOrnament from '../components/anim/SeasonPhotoOrnament';
import HomeToday from '../components/HomeToday';
import { MYSTERY_TITLES } from '../data/mysteryTitles';
import { getTodayMysteryKey } from '../utils/liturgicalCalendar';
import { useLocale, useT } from '../i18n';

const stagger = {
  animate: {
    transition: { staggerChildren: 0.12 },
  },
};

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.33, 1, 0.68, 1] } },
};

export default function Home() {
  const t = useT('home');
  const tc = useT();
  const { locale } = useLocale();
  return (
    <main className="page">
      {/* ── Hero Section ── */}
      <motion.section
        className="home-hero"
        variants={stagger}
        initial="initial"
        animate="animate"
      >
        <TwinkleCrosses />
        <Dove />
        <motion.div className="hero-copy" variants={fadeUp}>
          <div className="hero-mark">
            <LogoDraw size={64} showName={false} />
            <span className="eyebrow">{t('Um instante para o sagrado')}</span>
          </div>
          {/* O título é escrito “à mão”; o texto real fica para leitores de tela e buscadores. */}
          <SeasonOrnament />
          <h1 className="display hero-title-hand">
            <span className="sr-only">{t('Reze com calma. Viva com fé.')}</span>
            <HandwritingText lines={[t('Reze com calma.'), t('Viva com fé.')]} />
          </h1>
          <p className="lead">
            {t('Um refúgio diário para o silêncio, a contemplação dos mistérios e a Palavra que sustenta o caminho.')}
          </p>
        </motion.div>

        {/* Cartão do terço de hoje: a foto com o mistério do dia e o botão por cima. */}
        <motion.div className="hero-image" variants={fadeUp}>
          <img
            src="/img2/img-terco.webp"
            width="612"
            height="408"
            alt={t('Mãos segurando um terço em oração')}
          />
          <SeasonPhotoOrnament />
          <div className="hero-image-caption">
            <span className="hero-image-kicker">{t('Terço de hoje · ~20 min')}</span>
            <strong>{tc(MYSTERY_TITLES[getTodayMysteryKey()])}</strong>
            <Link className="btn btn-on-photo" to="/home/oracoes">
              {t('Começar a rezar')}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </motion.section>

      <HomeToday />

      {/* ── Oração do momento do dia, escrita com uma pena ── */}
      <PrayerNow />

      {/* ── Leitura Diária em 3 Blocos (5 a 10 min, sem Evangelho) ──
          Vem da Bíblia Ave-Maria e de reflexões em português: nos outros idiomas fica de fora. */}
      {locale === 'pt' && <DailyReading3Blocks />}
    </main>
  );
}



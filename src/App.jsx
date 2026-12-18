import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navigate, Link } from './i18n/router';
import { LocaleProvider, useT } from './i18n';
import { LOCALE_IDS } from './i18n/locales';
import { routePattern } from './i18n/routes';
import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import Feedback from './components/Feedback';
import RelatedLinks from './components/RelatedLinks';
import Home from './pages/Home';
import usePageMeta from './utils/usePageMeta';
import { SeasonContext, useSeasonTheme } from './utils/useSeasonTheme';
import { account } from './utils/account';
import Angel from './components/anim/Angel';
import SiteBackground from './components/anim/SiteBackground';
import RosaryLoader from './components/anim/RosaryLoader';
import { JORNADA_ATIVA, TRILHAS_ATIVAS } from './utils/features';

// A página inicial vem no pacote principal; as demais são baixadas só quando abertas.
// As do menu também são baixadas em segundo plano depois que o site abre: assim, ao
// tocar nelas, não aparece o carregador entre uma página e outra (era uma das piscadas).
const loadLeituras = () => import('./pages/Leituras');
const loadOracoes = () => import('./pages/Oracoes');
const loadEscolaDaFe = () => import('./pages/EscolaDaFe');
const loadCalendario = () => import('./pages/Calendario');
const loadSantos = () => import('./pages/Santos');
const MENU_PAGES = [loadLeituras, loadOracoes, loadEscolaDaFe, loadCalendario, loadSantos];

const Misterios = lazy(() => import('./pages/Misterios'));
const Leituras = lazy(loadLeituras);
const Oracoes = lazy(loadOracoes);
const EscolaDaFe = lazy(loadEscolaDaFe);
const Calendario = lazy(loadCalendario);
const Santos = lazy(loadSantos);
const Santo = lazy(() => import('./pages/Santo'));
const Privacidade = lazy(() => import('./pages/Privacidade'));
const Creditos = lazy(() => import('./pages/Creditos'));
const Confissao = lazy(() => import('./pages/Confissao'));
// A Jornada só entra no build quando a flag está ligada (VITE_JORNADA=true); sem ela, /jornada mostra um "Em breve".
const Jornada = JORNADA_ATIVA ? lazy(() => import('./pages/Jornada')) : lazy(() => import('./pages/JornadaEmBreve'));
const Novenas = lazy(() => import('./pages/Novenas'));
// Trilhas e quizzes só entram no build com a flag ligada (em teste, como a Jornada).
const Trilhas = TRILHAS_ATIVAS ? lazy(() => import('./pages/Trilhas')) : null;
const Quiz = TRILHAS_ATIVAS ? lazy(() => import('./pages/Quiz')) : null;
const Comunidade = lazy(() => import('./pages/Comunidade'));
const Canticos = lazy(() => import('./pages/Canticos'));
const Cantico = lazy(() => import('./pages/Cantico'));
const OrdinarioMissa = lazy(() => import('./pages/OrdinarioMissa'));

// Cada página existe em todos os idiomas: /home/oracoes e /en/rosary-and-prayers.
function localized(ptPath, element) {
  return LOCALE_IDS.map((locale) => <Route key={`${locale}:${ptPath}`} path={routePattern(ptPath, locale)} element={element} />);
}

function NotFound() {
  const t = useT();
  return (
    <main className="page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Página não encontrada')}</span>
          <h1 className="section-title">{t('Este caminho não existe')}</h1>
        </div>
        <Angel />
      </div>
      <p className="lead">{t('O endereço pode ter mudado ou sido digitado errado.')}</p>
      <Link className="btn" to="/" style={{ marginTop: '1.5rem' }}>
        {t('Voltar para o início')}
      </Link>
    </main>
  );
}

function PageFallback() {
  return (
    <main className="page page-loading" aria-busy="true">
      <RosaryLoader />
    </main>
  );
}
// A página que sai some rápido, para a troca não parecer um piscar.
const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } },
};

const pageTransition = {
  duration: 0.35,
  ease: [0.33, 1, 0.68, 1],
};

function AnimatedRoutes() {
  const location = useLocation();

  // Depois que o site abre, baixa as páginas do menu sem atrapalhar.
  useEffect(() => {
    const preload = () => MENU_PAGES.forEach((load) => load().catch(() => {}));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preload, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(preload, 2500);
    return () => clearTimeout(t);
  }, []);

  // Ao abrir outra página, começa do topo, mas só depois que a anterior sumiu: rolar
  // antes fazia a página que saía pular para o topo e piscar.
  const scrollToTop = () => window.scrollTo(0, 0);

  // Título, descrição e endereço canônico de cada página (SEO).
  usePageMeta(location.pathname);

  return (
    <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={pageTransition}
      >
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            {localized('/', <Home />)}
            {localized('/home/misterio', <Misterios />)}
            {localized('/home/leituras', <Leituras />)}
            {localized('/home/ordinario-da-missa', <OrdinarioMissa />)}
            {localized('/home/oracoes', <Oracoes />)}
            {localized('/home/escola-da-fe', <EscolaDaFe />)}
            {/* Endereço antigo da página */}
            {localized('/home/curiosidades', <Navigate to="/home/escola-da-fe" replace />)}
            {localized('/home/calendario', <Calendario />)}
            {localized('/home/santos', <Santos />)}
            {localized('/home/santos/:slug', <Santo />)}
            {localized('/home/canticos', <Canticos />)}
            {localized('/home/canticos/:id', <Cantico />)}
            {localized('/privacidade', <Privacidade />)}
            {localized('/creditos', <Creditos />)}
            {localized('/home/confissao', <Confissao />)}
            {localized('/jornada', <Jornada />)}
            {localized('/comunidade', <Comunidade />)}
            {localized('/home/novenas', <Novenas />)}
            {localized('/home/novenas/:id', <Novenas />)}
            {TRILHAS_ATIVAS ? (
              <>
                {localized('/home/trilhas', <Trilhas />)}
                {localized('/home/trilhas/:id', <Trilhas />)}
                {localized('/home/trilhas/:id/quiz/:level', <Quiz />)}
                {localized('/home/quiz/aleatorio', <Quiz />)}
              </>
            ) : (
              // Sem as trilhas, os endereços antigos levam à Escola da Fé.
              <>
                {localized('/home/trilhas/*', <Navigate to="/home/escola-da-fe" replace />)}
                {localized('/home/quiz/*', <Navigate to="/home/escola-da-fe" replace />)}
              </>
            )}
            {/* O antigo modo foco virou parte do guia do terço (as dezenas são rezadas lá). */}
            {localized('/home/misterio/foco/*', <Navigate to="/home/oracoes" replace />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function SkipLink() {
  const t = useT();
  return (
    <a href="#conteudo" className="skip-link">
      {t('Pular para o conteúdo')}
    </a>
  );
}

export default function App() {
  // Tema do tempo litúrgico (Advento, Natal, Quaresma, Páscoa...): troca cores e enfeites sozinho.
  const season = useSeasonTheme();

  // Quem já entrou com Google: traz o progresso feito em outros aparelhos e volta a salvar sozinho.
  useEffect(() => {
    account.resume();
  }, []);

  return (
    <SeasonContext.Provider value={season}>
      <BrowserRouter>
        <LocaleProvider>
        {/* reducedMotion="user": as animações do Framer Motion seguem a preferência do sistema. */}
        <MotionConfig reducedMotion="user">
          <div className="app-shell">
            <SiteBackground />
            <SkipLink />
            <Header />
            <div id="conteudo" tabIndex={-1} className="content-anchor">
              <AnimatedRoutes />
              <RelatedLinks />
            </div>
            <Feedback />
            <Footer />
            <BottomNav />
          </div>
        </MotionConfig>
        </LocaleProvider>
      </BrowserRouter>
    </SeasonContext.Provider>
  );
}

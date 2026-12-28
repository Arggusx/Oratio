import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink } from '../i18n/router';
import { BookOpen, CalendarDays, ChevronRight, Compass, GraduationCap, Home, X } from 'lucide-react';
import { JORNADA_ATIVA } from '../utils/features';
import { msg, useT } from '../i18n';
import { NAV_LINKS, useNavState } from './navMenu';

// Contas e cruz: ícone de "Terço e Orações" (o lucide não tem um terço).
function RosaryIcon({ size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="3.5" r="1.4" />
      <circle cx="17" cy="5.5" r="1.4" />
      <circle cx="19" cy="10.5" r="1.4" />
      <circle cx="7" cy="5.5" r="1.4" />
      <circle cx="5" cy="10.5" r="1.4" />
      <path d="M6.5 13.5 12 15.5l5.5-2" />
      <path d="M12 15.5v7M9.5 18.5h5" />
    </svg>
  );
}

// Cinco itens com o Terço no meio, em destaque. O quinto é a Escola da Fé; com a Jornada
// ligada (VITE_JORNADA), é a Jornada, e a Escola da Fé vai para o topo (Header).
// "menu" liga o item ao submenu de navMenu.js: tocar nele abre as subpáginas.
const items = [
  { label: msg('Início'), to: '/', Icon: Home },
  { label: msg('Leituras'), to: '/home/leituras', Icon: BookOpen, menu: 'leituras' },
  { label: msg('Terço'), to: '/home/oracoes', Icon: RosaryIcon, main: true, menu: 'terco' },
  { label: msg('Calendário'), to: '/home/calendario', Icon: CalendarDays, menu: 'calendario' },
  JORNADA_ATIVA
    ? { label: msg('Jornada'), to: '/jornada', Icon: Compass }
    : { label: msg('Escola da Fé'), to: '/home/escola-da-fe', Icon: GraduationCap, menu: 'escola' },
];

const menuOf = (id) => NAV_LINKS.find((l) => l.id === id);

function ItemContent({ Icon, main, label }) {
  const t = useT();
  return (
    <>
      {main ? (
        <span className="bottom-nav-main-circle">
          <Icon size={24} aria-hidden="true" />
        </span>
      ) : (
        <Icon size={22} aria-hidden="true" />
      )}
      <span>{t(label)}</span>
    </>
  );
}

/** Navegação principal no celular: fica fixa no rodapé da tela, ao alcance do polegar. */
export default function BottomNav() {
  const t = useT();
  const { pathname, search } = useLocation();
  const { current, isSubActive } = useNavState();
  const [openId, setOpenId] = useState(null);
  const open = openId ? menuOf(openId) : null;

  // Fecha ao trocar de página e com Esc.
  useEffect(() => setOpenId(null), [pathname, search]);
  useEffect(() => {
    if (!openId) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpenId(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openId]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="fundo"
              className="bottom-sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenId(null)}
            />
            <motion.div
              key={open.id}
              id="submenu-celular"
              className="bottom-sheet"
              role="dialog"
              aria-label={t(open.label)}
              initial={{ y: '100%', opacity: 0.6 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(e, info) => (info.offset.y > 70 || info.velocity.y > 400) && setOpenId(null)}
            >
              <span className="bottom-sheet-grip" aria-hidden="true" />
              <div className="bottom-sheet-head">
                <strong>{t(open.label)}</strong>
                <button type="button" className="bottom-sheet-close" onClick={() => setOpenId(null)} aria-label={t('Fechar')}>
                  <X size={18} />
                </button>
              </div>
              <ul className="bottom-sheet-list">
                {open.items.map((sub) => {
                  const active = isSubActive(sub);
                  return (
                    <li key={sub.to}>
                      <Link
                        to={sub.to}
                        className={active ? 'active' : ''}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setOpenId(null)}
                      >
                        {t(sub.label)}
                        <ChevronRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav className="bottom-nav" aria-label={t('Menu principal')}>
        {items.map((item) => {
          const cls = ['bottom-nav-item', item.main ? 'bottom-nav-main' : ''];
          if (!item.menu) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => [...cls, isActive ? 'active' : ''].join(' ').trim()}
              >
                <ItemContent {...item} />
              </NavLink>
            );
          }
          const active = current?.id === item.menu;
          return (
            <button
              key={item.to}
              type="button"
              className={[...cls, active ? 'active' : '', openId === item.menu ? 'is-open' : ''].join(' ').trim()}
              aria-expanded={openId === item.menu}
              aria-controls={openId === item.menu ? 'submenu-celular' : undefined}
              aria-current={active ? 'page' : undefined}
              onClick={() => setOpenId((id) => (id === item.menu ? null : item.menu))}
            >
              <ItemContent {...item} />
            </button>
          );
        })}
      </nav>
    </>
  );
}

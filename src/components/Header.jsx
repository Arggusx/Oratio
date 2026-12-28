import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link, NavLink } from '../i18n/router';
import { ChevronDown, GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { useT } from '../i18n';
import SeasonChip from './SeasonChip';
import { JORNADA_ATIVA } from '../utils/features';
import { NAV_LINKS, useNavState } from './navMenu';

// Menu do topo: os itens e o estado da página aberta vêm de navMenu.js (os mesmos da barra do celular).

function NavMenu({ item, active, isSubActive }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname, search } = useLocation();
  const id = `submenu-${item.to.replace(/\W+/g, '-')}`;

  // Fecha ao trocar de página, ao clicar fora e com Esc.
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('.nav-menu-toggle')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={`nav-menu ${open ? 'is-open' : ''}`}
      onMouseEnter={(e) => e.nativeEvent.pointerType !== 'touch' && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <Link to={item.to} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
        {t(item.label)}
      </Link>
      <button
        type="button"
        className="nav-menu-toggle"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t('Abrir o menu de {item}', { item: t(item.label) })}
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <ul id={id} className="nav-menu-list" hidden={!open}>
        {item.items.map((sub) => (
          <li key={sub.to}>
            <Link to={sub.to} className={isSubActive(sub) ? 'active' : ''} aria-current={isSubActive(sub) ? 'page' : undefined}>
              {t(sub.label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// No celular, os links ficam na barra inferior (BottomNav); aqui sobram a marca e o tema.
export default function Header() {
  const t = useT();
  const { current: currentItem, isSubActive } = useNavState();
  return (
    <header className="site-header">
      <nav className="nav" aria-label={t('Menu do topo')}>
        <NavLink to="/" className="brand">
          <span className="brand-mark">
            <img src="/img2/icon_site.webp" alt="" width="64" height="64" />
          </span>
          Oratio
        </NavLink>

        <div className="desktop-nav">
          {NAV_LINKS.map((item) =>
            item.items ? (
              <NavMenu key={item.to} item={item} active={item === currentItem} isSubActive={isSubActive} />
            ) : (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                {t(item.label)}
              </NavLink>
            ),
          )}
        </div>

        <div className="nav-actions">
          <SeasonChip />
          {/* Com a Jornada ligada, a Escola da Fé não cabe na barra inferior do celular: fica aqui, ao lado do tema. */}
          {JORNADA_ATIVA && (
            <NavLink
              to="/home/escola-da-fe"
              className={({ isActive }) => `header-icon-link ${isActive ? 'active' : ''}`}
              aria-label={t('Escola da Fé')}
              title={t('Escola da Fé')}
            >
              <GraduationCap size={20} aria-hidden="true" />
            </NavLink>
          )}
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

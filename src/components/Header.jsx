import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link, NavLink } from '../i18n/router';
import { ChevronDown, GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { msg, useT } from '../i18n';
import SeasonChip from './SeasonChip';
import { JORNADA_ATIVA } from '../utils/features';
import { toCanonical } from '../i18n/routes';

/*
 * Menu do topo. Cada item leva à página principal; os que têm "items" abrem um
 * submenu com as subpáginas (ao passar o mouse ou pela setinha, que também
 * funciona com o teclado e no toque).
 */
const links = [
  { label: msg('Início'), to: '/' },
  {
    label: msg('Leituras'),
    to: '/home/leituras',
    items: [
      { label: msg('Leituras do dia'), to: '/home/leituras' },
      { label: msg('Missa de hoje'), to: '/home/ordinario-da-missa' },
      { label: msg('Cânticos'), to: '/home/canticos' },
    ],
  },
  {
    label: msg('Terço e Orações'),
    to: '/home/oracoes',
    items: [
      { label: msg('Terço'), to: '/home/oracoes' },
      { label: msg('Terço nórdico'), to: '/home/oracoes?secao=nordico' },
      { label: msg('Mistérios do terço'), to: '/home/misterio' },
      { label: msg('Orações'), to: '/home/oracoes?secao=oracoes' },
      { label: msg('Novenas'), to: '/home/novenas' },
      { label: msg('Santos'), to: '/home/santos' },
      { label: msg('Confissão'), to: '/home/confissao' },
      { label: msg('Pedidos de oração'), to: '/comunidade' },
    ],
  },
  {
    label: msg('Calendário'),
    to: '/home/calendario',
    items: [
      { label: msg('Calendário do mês'), to: '/home/calendario' },
      { label: msg('Leituras do dia'), to: '/home/leituras' },
      { label: msg('Festas dos santos'), to: '/home/santos' },
    ],
  },
  {
    label: msg('Escola da Fé'),
    to: '/home/escola-da-fe',
    items: [
      { label: msg('Curiosidades'), to: '/home/escola-da-fe' },
      { label: msg('Na Missa'), to: '/home/escola-da-fe?secao=missa' },
      { label: msg('Símbolos'), to: '/home/escola-da-fe?secao=simbolos' },
      { label: msg('Santos e milagres'), to: '/home/escola-da-fe?secao=santos' },
    ],
  },
  // A Jornada só aparece no menu quando estiver ligada (VITE_JORNADA); na produção, ainda não.
  ...(JORNADA_ATIVA ? [{ label: msg('Jornada'), to: '/jornada' }] : []),
];

/**
 * Item do topo da página aberta: o da própria página e, se nenhum, o primeiro cujo submenu
 * a tem (Leituras do dia aparece também no Calendário, mas só Leituras fica marcado).
 * Compara pelo caminho canônico, sem a query.
 */
function useCurrentItem() {
  const { pathname } = useLocation();
  const current = toCanonical(pathname).path;
  const matches = (to) => {
    const p = to.split('?')[0];
    return p === '/' ? current === '/' : current === p || current.startsWith(`${p}/`);
  };
  return links.find((item) => matches(item.to)) ?? links.find((item) => item.items?.some((i) => matches(i.to)));
}

function NavMenu({ item, active }) {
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
            <Link to={sub.to}>{t(sub.label)}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// No celular, os links ficam na barra inferior (BottomNav); aqui sobram a marca e o tema.
export default function Header() {
  const t = useT();
  const currentItem = useCurrentItem();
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
          {links.map((item) =>
            item.items ? (
              <NavMenu key={item.to} item={item} active={item === currentItem} />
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

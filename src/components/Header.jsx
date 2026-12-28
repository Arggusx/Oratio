import { NavLink } from '../i18n/router';
import { GraduationCap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { msg, useT } from '../i18n';
import SeasonChip from './SeasonChip';
import { JORNADA_ATIVA } from '../utils/features';

const links = [
  [msg('Início'), '/'],
  [msg('Leituras'), '/home/leituras'],
  [msg('Terço e Orações'), '/home/oracoes'],
  [msg('Calendário'), '/home/calendario'],
  [msg('Escola da Fé'), '/home/escola-da-fe'],
  // A Jornada só aparece no menu quando estiver ligada (VITE_JORNADA); na produção, ainda não.
  ...(JORNADA_ATIVA ? [[msg('Jornada'), '/jornada']] : []),
];

// No celular, os links ficam na barra inferior (BottomNav); aqui sobram a marca e o tema.
export default function Header() {
  const t = useT();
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
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {t(label)}
            </NavLink>
          ))}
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

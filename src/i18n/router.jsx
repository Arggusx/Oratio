/* ============================================================
   Link, NavLink, Navigate e useNavigate que já levam ao endereço
   do idioma atual. O código continua escrevendo os caminhos em
   português (to="/home/oracoes"); em inglês vira /en/rosary-and-prayers.
   ============================================================ */

import { forwardRef, useCallback } from 'react';
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  Navigate as RouterNavigate,
  useNavigate as useRouterNavigate,
} from 'react-router-dom';
import { useLocale } from './index.jsx';

function useLocalize() {
  const { path } = useLocale();
  return useCallback(
    (to) => {
      if (typeof to === 'string') return path(to);
      if (to && typeof to === 'object' && typeof to.pathname === 'string') return { ...to, pathname: path(to.pathname) };
      return to;
    },
    [path],
  );
}

export const Link = forwardRef(function Link({ to, ...props }, ref) {
  const localize = useLocalize();
  return <RouterLink ref={ref} to={localize(to)} {...props} />;
});

export const NavLink = forwardRef(function NavLink({ to, ...props }, ref) {
  const localize = useLocalize();
  return <RouterNavLink ref={ref} to={localize(to)} {...props} />;
});

export function Navigate({ to, ...props }) {
  const localize = useLocalize();
  return <RouterNavigate to={localize(to)} {...props} />;
}

export function useNavigate() {
  const navigate = useRouterNavigate();
  const localize = useLocalize();
  return useCallback((to, options) => (typeof to === 'number' ? navigate(to) : navigate(localize(to), options)), [navigate, localize]);
}

import { useLocation } from 'react-router-dom';
import { msg } from '../i18n/msg.js';
import { JORNADA_ATIVA } from '../utils/features';
import { toCanonical } from '../i18n/routes';

/*
 * Menu principal do site, usado no topo (computador) e na barra inferior (celular).
 * Os itens com "items" abrem um submenu com as subpáginas: é por ele que se chega às
 * seções das páginas (Terço nórdico, Orações, Símbolos...), que não têm mais abas próprias.
 */
export const NAV_LINKS = [
  { id: 'inicio', label: msg('Início'), to: '/' },
  {
    id: 'leituras',
    label: msg('Leituras'),
    to: '/home/leituras',
    items: [
      { label: msg('Leituras do dia'), to: '/home/leituras' },
      { label: msg('Missa de hoje'), to: '/home/ordinario-da-missa' },
      { label: msg('Cânticos'), to: '/home/canticos' },
    ],
  },
  {
    id: 'terco',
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
    id: 'calendario',
    label: msg('Calendário'),
    to: '/home/calendario',
    items: [
      { label: msg('Calendário do mês'), to: '/home/calendario' },
      { label: msg('Leituras do dia'), to: '/home/leituras' },
      { label: msg('Festas dos santos'), to: '/home/santos' },
    ],
  },
  {
    id: 'escola',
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
  ...(JORNADA_ATIVA ? [{ id: 'jornada', label: msg('Jornada'), to: '/jornada' }] : []),
];

/**
 * Página aberta, para marcar o menu:
 * - current: o item principal da página (o da própria página e, se nenhum, o primeiro cujo
 *   submenu a tem; Leituras do dia aparece também no Calendário, mas só Leituras fica marcado);
 * - isSubActive(sub): o subitem é exatamente a página e a seção abertas (?secao=...).
 * Compara pelo caminho canônico em português, o mesmo em todos os idiomas.
 */
export function useNavState() {
  const { pathname, search } = useLocation();
  const current = toCanonical(pathname).path;
  const secao = new URLSearchParams(search).get('secao');
  const matches = (to) => {
    const p = to.split('?')[0];
    return p === '/' ? current === '/' : current === p || current.startsWith(`${p}/`);
  };
  const item =
    NAV_LINKS.find((link) => matches(link.to)) ?? NAV_LINKS.find((link) => link.items?.some((i) => matches(i.to)));
  const isSubActive = (sub) => {
    const [p, query = ''] = sub.to.split('?');
    return current === p && (new URLSearchParams(query).get('secao') ?? null) === secao;
  };
  return { current: item, isSubActive };
}

import { useLocation } from 'react-router-dom';
import { Link } from '../i18n/router';
import { BookOpen, CalendarDays, Church, Compass, Flame, HandHeart, Heart, Music, Sparkles, Users } from 'lucide-react';
import { TRILHAS_ATIVAS } from '../utils/features';
import './RelatedLinks.css';
import { msg, useT } from '../i18n';
import { toCanonical } from '../i18n/routes';

/**
 * "Continue no Oratio": três páginas relacionadas no fim de cada página de conteúdo.
 * Ajuda quem está rezando a encontrar o próximo passo e os buscadores a descobrirem as páginas.
 */
const LINKS = {
  leituras: { to: '/home/leituras', title: msg('Liturgia diária'), text: msg('Leituras, salmo e Evangelho do dia.'), Icon: BookOpen },
  missa: { to: '/home/ordinario-da-missa', title: msg('Ordinário da Missa'), text: msg('As partes da Missa e as respostas.'), Icon: Church },
  canticos: { to: '/home/canticos', title: msg('Cânticos da Missa'), text: msg('Hinos para cada momento da Missa.'), Icon: Music },
  oracoes: { to: '/home/oracoes', title: msg('Como rezar o terço'), text: msg('O passo a passo, conta por conta.'), Icon: Heart },
  misterio: { to: '/home/misterio', title: msg('Mistérios do terço'), text: msg('Qual mistério rezar em cada dia.'), Icon: Sparkles },
  calendario: { to: '/home/calendario', title: msg('Calendário católico'), text: msg('Dias santos, festas e feriados.'), Icon: CalendarDays },
  santos: { to: '/home/santos', title: msg('Santos e orações'), text: msg('História e oração de cada santo.'), Icon: Church },
  novenas: { to: '/home/novenas', title: msg('Novenas'), text: msg('Nove dias de oração, um tema por dia.'), Icon: Flame },
  escola: { to: '/home/escola-da-fe', title: msg('Escola da Fé'), text: msg('Dúvidas, Missa, símbolos e milagres.'), Icon: Compass },
  confissao: { to: '/home/confissao', title: msg('Exame de consciência'), text: msg('Prepare-se para a confissão.'), Icon: HandHeart },
  trilhas: { to: '/home/trilhas', title: msg('Trilhas e quiz'), text: msg('Aprenda a fé, uma etapa por dia.'), Icon: Compass },
  comunidade: { to: '/comunidade', title: msg('Mural de intenções'), text: msg('Reze pelos pedidos de outras pessoas.'), Icon: Users },
};

// Para cada página (ou começo de endereço), as três sugestões, da mais próxima à mais distante.
const RELATED = [
  ['/home/leituras', ['oracoes', 'misterio', 'calendario']],
  ['/home/ordinario-da-missa', ['canticos', 'leituras', 'escola']],
  ['/home/oracoes', ['misterio', 'novenas', 'santos']],
  ['/home/misterio', ['oracoes', 'leituras', 'novenas']],
  ['/home/calendario', ['leituras', 'santos', 'novenas']],
  ['/home/santos', ['novenas', 'calendario', 'oracoes']],
  ['/home/escola-da-fe', ['trilhas', 'canticos', 'confissao', 'santos']],
  ['/home/confissao', ['oracoes', 'escola', 'leituras']],
  ['/home/novenas', ['santos', 'oracoes', 'comunidade']],
  ['/home/trilhas', ['escola', 'santos', 'misterio']],
  // (com as trilhas desligadas, estes endereços nem existem)
  ['/home/quiz', ['escola', 'trilhas', 'santos']],
  ['/comunidade', ['oracoes', 'novenas', 'leituras']],
  ['/home/canticos', ['missa', 'leituras', 'escola']],
];

export default function RelatedLinks() {
  const t = useT();
  // Compara pelo caminho em português, o mesmo em todos os idiomas.
  const pathname = toCanonical(useLocation().pathname).path;
  const entry = RELATED.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!entry) return null;
  // Sem as trilhas (produção), o atalho delas sai e entra a próxima sugestão da lista.
  const keys = entry[1].filter((k) => TRILHAS_ATIVAS || k !== 'trilhas').slice(0, 3);

  return (
    <nav className="related-links" aria-labelledby="related-links-title">
      <span className="eyebrow">{t('Continue no Oratio')}</span>
      <h2 id="related-links-title" className="related-links-title">
        {t('Para o próximo passo')}
      </h2>
      <ul className="related-links-list">
        {keys.map((key) => {
          const { to, title, text, Icon } = LINKS[key];
          return (
            <li key={key}>
              <Link to={to} className="related-link">
                <span className="related-link-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>{t(title)}</strong>
                  <small>{t(text)}</small>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

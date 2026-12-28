import { ChevronRight } from 'lucide-react';
import { Link } from '../i18n/router';
import { useT } from '../i18n';

/**
 * Caminho até a página (Início › Santos › São Bento). O último item é a própria página,
 * sem link. Os mesmos passos vão para o Google como BreadcrumbList no pré-render
 * (src/seo/pageContent.js, breadcrumbsFor).
 * items: [{ label, to? }], com "to" no caminho em português.
 */
export default function Breadcrumb({ items }) {
  const t = useT();
  return (
    <nav className="breadcrumb" aria-label={t('Caminho até esta página')}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.to ?? item.label}>
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <>
                  <Link to={item.to}>{item.label}</Link>
                  <ChevronRight size={14} aria-hidden="true" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

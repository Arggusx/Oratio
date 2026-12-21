import { useId } from 'react';
import { Globe } from 'lucide-react';
import { useLocale, useT } from '../i18n';
import { LOCALES, LOCALE_IDS } from '../i18n/locales';

/**
 * Seletor de idioma do topo: mostra a sigla (PT/EN) e, ao tocar, a lista nativa
 * do sistema (boa no celular e com leitor de tela). A escolha fica salva.
 */
export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const t = useT();
  const id = useId();

  return (
    <div className="lang-switcher">
      <Globe size={16} aria-hidden="true" />
      <span className="lang-switcher-code" aria-hidden="true">
        {LOCALES[locale].short}
      </span>
      <label htmlFor={id} className="sr-only">
        {t('Idioma')}
      </label>
      <select id={id} value={locale} onChange={(e) => setLocale(e.target.value)} title={t('Idioma')}>
        {LOCALE_IDS.map((l) => (
          <option key={l} value={l} lang={LOCALES[l].tag}>
            {LOCALES[l].label}
          </option>
        ))}
      </select>
    </div>
  );
}

import { Link } from '../i18n/router';
import { Cross, Github } from 'lucide-react';
import ShareButton from './ShareButton';
import { useLocale, useT } from '../i18n';

export default function Footer() {
  const t = useT();
  const { locale } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          {/* Coluna 1: Marca e Missão */}
          <div className="footer-col brand-col">
            <div className="footer-brand-header">
              <img src="/img2/icon_site.webp" alt="" className="footer-brand-icon" width="28" height="28" />
              <span className="footer-brand-name">Oratio Daily</span>
            </div>
            <p className="footer-description">
              {t('Um espaço dedicado à contemplação, oração e espiritualidade católica. Que a Palavra e a devoção diária tragam paz e esperança ao seu coração.')}
            </p>
            <div className="footer-share">
              <ShareButton
                path="/"
                title="Oratio Daily"
                text={t('Conheça o Oratio: terço, liturgia diária e orações, tudo num lugar só.')}
                label={t('Compartilhar o Oratio')}
                variant="solid"
              />
            </div>
          </div>

          {/* Coluna 2: Navegação Rápida */}
          <div className="footer-col">
            <h4 className="footer-col-title">{t('Navegação')}</h4>
            <ul className="footer-nav-list">
              <li><Link to="/">{t('Início')}</Link></li>
              <li><Link to="/home/misterio">{t('Mistérios do Terço')}</Link></li>
              <li><Link to="/home/leituras">{t('Liturgia Diária')}</Link></li>
              <li><Link to="/home/oracoes">{t('Terço e Orações')}</Link></li>
              <li><Link to="/home/calendario">{t('Calendário Católico')}</Link></li>
              <li><Link to="/home/santos">{t('Santos')}</Link></li>
              <li><Link to="/home/escola-da-fe">{t('Escola da Fé')}</Link></li>
            </ul>
          </div>

          {/* Coluna 3: Fontes e Desenvolvedor / Contato */}
          <div className="footer-col">
            <h4 className="footer-col-title">{t('Informações & Contato')}</h4>
            {/* A fonte das leituras muda com o idioma: Canção Nova em português, USCCB em inglês. */}
            {locale === 'pt' ? (
              <a href="https://www.cancaonova.com/" target="_blank" rel="noopener noreferrer" className="footer-info-text">{t.rich('Conteúdo litúrgico fornecido por <b>Canção Nova</b>.', { b: (c) => <strong>{c}</strong> })}</a>
            ) : (
              <a href="https://bible.usccb.org/" target="_blank" rel="noopener noreferrer" className="footer-info-text">{t.rich('Daily readings: <b>USCCB</b> (New American Bible).', { b: (c) => <strong>{c}</strong> })}</a>
            )}
            <div className="footer-contact">
              <a
                href="https://github.com/Arggusx/Oratio"
                target="_blank"
                rel="noopener noreferrer"
                className="github-contact-btn"
              >
                <Github size={16} />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-divider">
            <Cross size={14} />
          </div>
          <p className="footer-copy">{t.rich('© {year} <b>Oratio</b>. Todos os direitos reservados. Desenvolvido por <b>Douglas/Arggusx</b>', { year, b: (c) => <strong>{c}</strong> })}
          </p>
          <p className="footer-copy">
            <Link to="/privacidade" className="footer-privacy-link">{t('Política de Privacidade')}</Link>
            {' · '}
            <Link to="/creditos" className="footer-privacy-link">{t('Créditos das imagens')}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

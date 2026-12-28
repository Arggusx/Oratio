import { useState } from 'react';
import { Navigate, useCanonicalParams } from '../i18n/router';
import { BookmarkCheck, BookmarkPlus, CalendarDays, ChevronDown } from 'lucide-react';
import { AmenButton, CopyCheckIcon } from '../components/anim/AnimatedIcons';
import { formatFeast, intentionLabel } from '../data/saints';
import { usePrayers, useSaints } from '../i18n/content';
import SaoBentoSection from '../components/SaoBentoSection';
import { SaintInitial } from '../components/SaintsDirectory';
import ImageCredit from '../components/ImageCredit';
import ShareButton from '../components/ShareButton';
import { saintImages } from '../data/imageCredits';
import { journey, useJourney } from '../utils/journeyStore';
import { JORNADA_ATIVA } from '../utils/features';
import { useLocale, useT } from '../i18n';
import Breadcrumb from '../components/Breadcrumb';

function SaintPrayer({ prayer, defaultOpen }) {
  const t = useT('saints');
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${prayer.title}\n\n${prayer.text}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Erro ao copiar oração:', err);
    }
  };

  return (
    <article className={`saint-prayer ${open ? 'is-open' : ''}`}>
      <button className="saint-prayer-trigger" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>
          <strong>{prayer.title}</strong>
          {prayer.intentions?.length > 0 && (
            <span className="saint-prayer-tags">
              {prayer.intentions.map((id) => (
                <span key={id} className="intention-tag">{intentionLabel(id)}</span>
              ))}
            </span>
          )}
        </span>
        <ChevronDown size={18} className={`arrow-icon ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="saint-prayer-body">
          <p className="prayer-full-text">{prayer.text}</p>
          {prayer.latin && (
            <p className="prayer-accordion-latin" lang="la">
              <strong>{t('Em latim:')}</strong> {prayer.latin}
            </p>
          )}
          {prayer.note && <p className="prayer-accordion-note">{prayer.note}</p>}
          {prayer.ptOnly && <p className="prayer-accordion-note">{t('Sem versão tradicional neste idioma: a oração aparece em português.')}</p>}
          {prayer.source && <p className="prayer-now-source">{prayer.source}</p>}
          <button className={`btn-block-action ${copied ? 'copied' : ''}`} onClick={copy}>
            <CopyCheckIcon done={copied} size={14} />
            <span>{copied ? t('Copiada') : t('Copiar oração')}</span>
          </button>
          <AmenButton />
        </div>
      )}
    </article>
  );
}

// Toque discreto: guarda o santo na coleção da Jornada.
function CollectButton({ slug }) {
  const t = useT('saints');
  const { saints: collected } = useJourney();
  const has = collected.includes(slug);
  return (
    <button
      type="button"
      className={`saint-collect ${has ? 'is-done' : ''}`}
      onClick={() => journey.toggleSaint(slug)}
      aria-pressed={has}
    >
      {has ? <BookmarkCheck size={15} aria-hidden="true" /> : <BookmarkPlus size={15} aria-hidden="true" />}
      {has ? t('Na sua coleção') : t('Guardar na coleção')}
    </button>
  );
}

export default function Santo() {
  const t = useT('saints');
  const tc = useT();
  const prayers = usePrayers();
  const { getSaint } = useSaints();
  const { info } = useLocale();
  const { slug } = useCanonicalParams('/home/santos/:slug');
  const saint = getSaint(slug);

  if (!saint) return <Navigate to="/home/santos" replace />;

  // Oração principal primeiro, depois as orações por intenção.
  const ownPrayers = prayers
    .filter((p) => p.saint === saint.slug)
    .sort((a, b) => Number(Boolean(b.main)) - Number(Boolean(a.main)));

  // Santo ainda sem oração própria: uma oração simples de intercessão.
  const saintPrayers =
    ownPrayers.length > 0
      ? ownPrayers
      : [
          {
            id: `intercessao-${saint.slug}`,
            title: t('Oração a {nome}', { nome: saint.name }),
            intentions: saint.intentions,
            text: t('{nome}, que seguistes Jesus com fidelidade e hoje contemplais a face de Deus, intercedei por mim. Apresentai ao Senhor o meu pedido [faça aqui o seu pedido] e alcançai-me a graça de viver o Evangelho com o mesmo amor com que vós o vivestes. Amém.\n\n{nome}, rogai por nós.', { nome: saint.name }),
          },
        ];

  return (
    <main className="page saint-page">
      <Breadcrumb items={[{ label: tc('Início'), to: '/' }, { label: tc('Santos'), to: '/home/santos' }, { label: saint.name }]} />

      <header className="saint-hero">
        <SaintInitial saint={saint} large />
        <div>
          <span className="eyebrow">{saint.title}</span>
          <h1 className="section-title">{saint.name}</h1>
          <p className="saint-hero-meta">
            <span>
              <CalendarDays size={15} />
              {t('Festa: {data}', { data: formatFeast(saint.feast, info.tag) })}
            </span>
            {saint.lifespan && <span>{saint.lifespan}</span>}
          </p>
          {saint.feastNote && <p className="saint-hero-note">{saint.feastNote}</p>}
          <div className="saint-hero-actions">
            {JORNADA_ATIVA && <CollectButton slug={saint.slug} />}
            <ShareButton
              title={`${saint.name} | Oratio Daily`}
              text={t('A história e a oração de {nome}:', { nome: saint.name })}
            />
          </div>
        </div>
      </header>
      <ImageCredit image={saintImages[saint.slug]} className="saint-image-credit" />

      <section className="saint-section">
        <p className="saint-bio">{saint.bio}</p>

        {saint.quote && (
          <blockquote className="saint-quote">
            <p>“{saint.quote.text}”</p>
            <cite>— {saint.quote.author}</cite>
          </blockquote>
        )}

        <div className="saint-patron">
          <h2>{t('Padroeiro(a) de')}</h2>
          <ul>
            {saint.patronOf.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {saint.sections?.map((section) => (
        <section key={section.title} className="saint-section">
          <h2 className="saint-section-title">{section.title}</h2>
          {section.paragraphs.map((text) => (
            <p key={text.slice(0, 40)} className="saint-bio saint-paragraph">{text}</p>
          ))}
        </section>
      ))}

      {saint.miracles && (
        <section className="saint-section">
          <h2 className="saint-section-title">{t('Milagres reconhecidos')}</h2>
          <div className="saint-miracles">
            {saint.miracles.map((miracle, i) => (
              <article key={miracle.title} className="saint-miracle">
                <span className="saint-miracle-label">{t('{n}º milagre', { n: i + 1 })}</span>
                <h3>{miracle.title}</h3>
                <p>{miracle.text}</p>
              </article>
            ))}
          </div>
          {saint.canonization && <p className="saint-canonization">{saint.canonization}</p>}
        </section>
      )}

      {saint.hasMedal && (
        <section className="saint-section">
          <SaoBentoSection showSaintLink={false} />
        </section>
      )}

      <section className="saint-section">
        <h2 className="saint-section-title">{t('Orações')}</h2>
        <div className="saint-prayers">
          {saintPrayers
            // A Oração de São Bento já aparece completa na seção da medalha.
            .filter((p) => !(saint.hasMedal && p.latin))
            .map((p, i) => (
              <SaintPrayer key={p.id} prayer={p} defaultOpen={i === 0} />
            ))}
        </div>
      </section>
    </main>
  );
}

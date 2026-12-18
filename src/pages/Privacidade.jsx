import { Link } from '../i18n/router';
import { JORNADA_ATIVA } from '../utils/features';
import { useLocale, useT } from '../i18n';

// Canal de contato do responsável pelo site (exigido pela LGPD, art. 41).
const CONTACT_EMAIL = 'dougclasher9@gmail.com';
const LAST_UPDATE = new Date(2026, 10, 6);

export default function Privacidade() {
  const t = useT('legal');
  const { tag } = useLocale().info;
  return (
    <main className="page privacy-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">{t('Transparência')}</span>
          <h1 className="section-title">{t('Política de Privacidade')}</h1>
        </div>
      </div>
      <p className="lead">
        {t('O Oratio é um site de oração e não exige cadastro: a conta com Google é opcional. Esta página explica, de forma simples, quais dados podem ser tratados quando você o usa, por quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).')}
      </p>
      <p className="privacy-updated">{t('Última atualização: {data}', {
        data: LAST_UPDATE.toLocaleDateString(tag, { day: 'numeric', month: 'long', year: 'numeric' }),
      })}</p>

      <section>
        <h2>{t('1. Quem é o responsável')}</h2>
        <p>
          {t('O Oratio é mantido por Douglas (Arggusx), que é o controlador dos dados tratados pelo site. Para qualquer dúvida ou pedido sobre seus dados, escreva para')}{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>

      <section>
        <h2>{t('2. Quais dados são tratados')}</h2>

        <h3>{t('Formulário de feedback')}</h3>
        <p>
          {t.rich('Quando você envia uma mensagem pelo botão <b>Feedback</b> (relato de erro, sugestão ou ideia), recebemos o tipo de mensagem, o texto que você escreveu (e qualquer dado que decidir incluir nele), o endereço da página do site em que você estava e, <b>somente se você informar</b>, o seu e-mail, usado apenas para responder. O envio é feito pelo serviço <b>Formspree</b>, que também pode registrar dados técnicos, como endereço IP e navegador, para entregar a mensagem e filtrar spam. Usamos as mensagens apenas para melhorar o site. A base legal é o seu consentimento, dado ao enviar (LGPD, art. 7º, I). Não peça nem envie dados sensíveis pelo formulário.', { b: (c) => <strong>{c}</strong> })}
        </p>

        <h3>{t('Dados guardados no seu próprio aparelho')}</h3>
        <p>
          {t.rich('O site guarda algumas preferências no armazenamento local do seu navegador (<em>localStorage</em>): o tema claro ou escuro, a data em que você recomeçou a leitura diária, cópias das leituras já carregadas, para abrir mais rápido, e', { em: (c) => <em>{c}</em> })}{' '}
          {JORNADA_ATIVA ? (
            <>
              {t.rich('o progresso da <b>Jornada</b> (dias de oração, novenas, trilhas, coleção, mapa, buquês espirituais, respostas dos quizzes e, se você escolher, o nome e a foto do medalhão)', { b: (c) => <strong>{c}</strong> })}
            </>
          ) : (
            <>{t('o seu progresso (dias de terço marcados, novenas, trilhas e respostas dos quizzes)')}</>
          )}
          {t.rich('. Sem conta, essas informações <b>ficam apenas no seu aparelho</b> e não são enviadas para nós. Você pode apagá-las a qualquer momento limpando os dados do site nas configurações do navegador.', { b: (c) => <strong>{c}</strong> })}
        </p>
        {JORNADA_ATIVA && (
          <p>{t.rich('A <b>foto do medalhão</b> é opcional. Ela é recortada e reduzida no próprio aparelho e nunca sai dele: não é enviada para nós nem para ninguém. Para apagá-la, toque em “Remover foto” na Jornada.', { b: (c) => <strong>{c}</strong> })}
          </p>
        )}

        <h3>{t('Conta com Google (opcional)')}</h3>
        {JORNADA_ATIVA ? (
          <p>
            {t.rich('Se você escolher <b>entrar com Google</b> na Jornada, recebemos do Google o identificador da sua conta, o seu e-mail e o primeiro nome, e guardamos uma cópia do progresso da Jornada para que ele fique igual em todos os seus aparelhos. A <b>foto do medalhão não vai para a conta</b>: continua só no aparelho. Não recebemos a sua senha do Google. A base legal é o seu consentimento, dado ao entrar (LGPD, art. 7º, I). Você pode sair ou <b>apagar a conta</b> a qualquer momento na própria Jornada; apagar a conta apaga o progresso guardado nela.', { b: (c) => <strong>{c}</strong> })}
          </p>
        ) : (
          <p>
            {t.rich('Se você <b>entrou com Google</b>, recebemos do Google o identificador da sua conta, o seu e-mail e o primeiro nome, e guardamos uma cópia do seu progresso para que ele fique igual em todos os seus aparelhos. Não recebemos a sua senha do Google. A base legal é o seu consentimento, dado ao entrar (LGPD, art. 7º, I). Para <b>apagar a conta</b> e o progresso guardado nela, escreva para', { b: (c) => <strong>{c}</strong> })}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        )}

        <h3>{t('Mensagens por e-mail (opcional)')}</h3>
        <p>
          {t.rich('Quem tem conta pode pedir para receber a Palavra do dia por e-mail, às 6h. Usamos o seu e-mail só para isso, e o envio é feito pelo serviço <b>Resend</b>. Para parar,', { b: (c) => <strong>{c}</strong> })}{' '}
          {JORNADA_ATIVA
            ? t('desmarque a opção na Jornada ou use o link que vem em toda mensagem.')
            : t('use o link que vem em toda mensagem.')}
        </p>

        <h3>{t('Registros técnicos de acesso')}</h3>
        <p>
          {t('Como qualquer site, o Oratio é hospedado num provedor (Vercel), que registra automaticamente dados de acesso, como endereço IP, data e hora e a página acessada, para manter o serviço funcionando e seguro. O mesmo vale para a nossa API de leituras, também hospedada na Vercel.')}
        </p>

        <h3>{t('Comunidade')}</h3>
        <p>
          {t('Para mostrar números como “hoje, 342 pessoas rezaram o terço” e “1.240 pessoas estão fazendo esta novena”, quando você marca um terço ou um dia de novena o site envia à nossa API só o tipo da marcação e um código aleatório criado no seu aparelho. Esse código não contém nenhum dado seu, e a API guarda apenas uma versão embaralhada dele (hash com chave secreta). O endereço IP também só é guardado embaralhado, com uma chave que muda todo dia, para limitar envios abusivos.')}
        </p>
        <p>
          {t.rich('No <b>mural de intenções</b>, o pedido e o primeiro nome (opcional) que você escrever ficam', { b: (c) => <strong>{c}</strong> })}
          <strong>{' '}{t('públicos')}</strong>{' '}{t('por 30 dias. Não escreva sobrenome, endereço, telefone ou detalhes que identifiquem alguém; links, e-mails e telefones são removidos automaticamente. Pedidos impróprios podem ser denunciados e saem do mural.')}
        </p>

        <h3>{t('Estatísticas de visitas')}</h3>
        <p>
          {t('Usamos o Vercel Web Analytics para saber quantas pessoas visitam o site e quais páginas são mais lidas. Ele não usa cookies e não identifica você: os dados são agregados e anônimos, sem guardar o endereço IP.')}
        </p>
      </section>

      <section>
        <h2>{t('3. Serviços de terceiros')}</h2>
        <p>{t('Para funcionar, o site se conecta a estes serviços, que recebem o endereço IP do seu aparelho:')}</p>
        <ul>
          <li>{t.rich('<b>Vercel</b> — hospedagem do site e da API de leituras.', { b: (c) => <strong>{c}</strong> })}</li>
          <li>{t.rich('<b>Google Fonts</b> — fornece as fontes de texto usadas no site.', { b: (c) => <strong>{c}</strong> })}</li>
          <li>{t.rich('<b>Formspree</b> — envio do formulário de feedback (somente se você usá-lo).', { b: (c) => <strong>{c}</strong> })}</li>
          <li>{t.rich('<b>Google</b> — login da conta (somente se você entrar com Google).', { b: (c) => <strong>{c}</strong> })}</li>
          <li>{t.rich('<b>Resend</b> — envio das mensagens por e-mail (somente se você pedir).', { b: (c) => <strong>{c}</strong> })}</li>
          <li>{t.rich('<b>Neon</b> — banco de dados da nossa API, onde ficam a Comunidade e as contas.', { b: (c) => <strong>{c}</strong> })}</li>
          <li>
            {t.rich('<b>Cloudflare Turnstile</b> — confirma que quem publica um pedido no mural da Comunidade não é um robô. Só é carregado na página da Comunidade e analisa sinais técnicos do navegador, sem cookies de rastreamento e sem quebra-cabeça.', { b: (c) => <strong>{c}</strong> })}
          </li>
          <li>
            {t.rich('<b>API de Liturgia</b> (liturgia.up.railway.app) — fornece as leituras da liturgia diária, com conteúdo da Canção Nova.', { b: (c) => <strong>{c}</strong> })}
          </li>
        </ul>
        <p>
          {t('Alguns desses serviços ficam fora do Brasil (principalmente nos Estados Unidos), o que configura transferência internacional de dados, permitida pela LGPD (art. 33) quando necessária para prestar o serviço.')}
        </p>
      </section>

      <section>
        <h2>{t('4. O que não fazemos')}</h2>
        <ul>
          <li>{t('Não usamos cookies de rastreamento nem anúncios.')}</li>
          <li>{t('Não vendemos nem compartilhamos seus dados para fins comerciais.')}</li>
          <li>{t('Não exigimos cadastro e nunca pedimos senha nem dados de pagamento; a conta com Google é opcional.')}</li>
        </ul>
      </section>

      <section>
        <h2>{t('5. Por quanto tempo guardamos')}</h2>
        <p>
          {t('As mensagens do formulário de feedback são guardadas pelo tempo necessário para analisá-las, por no máximo 12 meses, e depois apagadas. Os pedidos do mural deixam de aparecer depois de 30 dias e são apagados em até 12 meses; as marcações anônimas da Comunidade são mantidas só como contagem. Os dados da conta e o progresso guardado nela ficam até você apagar a conta. Os registros técnicos de acesso são mantidos pelos provedores de hospedagem conforme suas próprias políticas e as exigências legais.')}
        </p>
      </section>

      <section>
        <h2>{t('6. Seus direitos')}</h2>
        <p>{t('Pela LGPD (art. 18), você pode pedir, a qualquer momento:')}</p>
        <ul>
          <li>{t('a confirmação de que tratamos dados seus e o acesso a eles;')}</li>
          <li>{t('a correção de dados incompletos ou desatualizados;')}</li>
          <li>
            {t('a exclusão das mensagens que você enviou e da sua conta')}
            {JORNADA_ATIVA && t(' (o botão “Apagar conta” na Jornada faz isso na hora)')};
          </li>
          <li>{t('informações sobre com quem os dados foram compartilhados;')}</li>
          <li>{t('a revogação do seu consentimento.')}</li>
        </ul>
        <p>
          {t('Para exercer esses direitos, escreva para')}{' '}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{t('. Responderemos em até 15 dias. Se não ficar satisfeito, você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).')}
        </p>
      </section>

      <section>
        <h2>{t('7. Mudanças nesta política')}</h2>
        <p>
          {t.rich('Se esta política mudar, a nova versão será publicada nesta página com a data de atualização. Voltar para o <link>início</link>.', { link: (c) => <Link to="/">{c}</Link> })}</p>
      </section>
    </main>
  );
}

import { msg } from '../i18n/msg.js';

// Exame de consciência organizado pelos Dez Mandamentos, pelos Mandamentos da Igreja e pelos pecados capitais.
// As perguntas são um roteiro para a memória, não uma lista completa: o que não estiver aqui pode ser escrito à mão.

export const examination = [
  {
    id: 'deus',
    title: msg('Para com Deus'),
    commandments: [
      {
        id: 'm1',
        title: msg('1º mandamento'),
        subtitle: msg('Amar a Deus sobre todas as coisas'),
        items: [
          msg('Deixei de rezar por muito tempo ou rezei só por obrigação'),
          msg('Duvidei da fé de propósito ou a neguei diante dos outros'),
          msg('Recorri a horóscopo, simpatias, cartas, búzios ou espiritismo'),
          msg('Usei amuletos ou confiei em superstições'),
          msg('Coloquei dinheiro, trabalho, fama ou prazer acima de Deus'),
          msg('Desesperei da misericórdia de Deus ou abusei dela, pecando porque "depois me confesso"'),
          msg('Recebi a Comunhão em pecado grave'),
          msg('Escondi de propósito um pecado grave numa confissão'),
        ],
      },
      {
        id: 'm2',
        title: msg('2º mandamento'),
        subtitle: msg('Não tomar seu santo nome em vão'),
        items: [
          msg('Usei o nome de Deus, de Maria ou dos santos com desrespeito ou em brincadeiras'),
          msg('Blasfemei ou falei mal de Deus ou da Igreja'),
          msg('Jurei em falso ou jurei sem necessidade'),
          msg('Fiz uma promessa a Deus e não cumpri'),
        ],
      },
      {
        id: 'm3',
        title: msg('3º mandamento'),
        subtitle: msg('Guardar domingos e festas de guarda'),
        items: [
          msg('Faltei à Missa no domingo ou num dia santo de preceito sem motivo grave'),
          msg('Cheguei atrasado ou saí antes do fim da Missa sem motivo'),
          msg('Fiquei distraído de propósito durante a Missa (celular, conversas)'),
          msg('Trabalhei ou fiz outros trabalhar no domingo sem necessidade'),
        ],
      },
    ],
  },
  {
    id: 'proximo',
    title: msg('Para com o próximo e comigo mesmo'),
    commandments: [
      {
        id: 'm4',
        title: msg('4º mandamento'),
        subtitle: msg('Honrar pai e mãe'),
        items: [
          msg('Desobedeci ou faltei com respeito aos meus pais ou responsáveis'),
          msg('Abandonei ou não ajudei meus pais na velhice ou na doença'),
          msg('Descuidei da educação e da fé dos meus filhos'),
          msg('Fui injusto ou ríspido com quem depende de mim'),
          msg('Desrespeitei professores, chefes ou autoridades legítimas'),
        ],
      },
      {
        id: 'm5',
        title: msg('5º mandamento'),
        subtitle: msg('Não matar'),
        items: [
          msg('Agredi alguém fisicamente ou com palavras'),
          msg('Guardei ódio, rancor ou desejo de vingança'),
          msg('Recusei-me a perdoar'),
          msg('Fiz, aconselhei ou ajudei num aborto'),
          msg('Coloquei vidas em risco dirigindo de forma imprudente ou após beber'),
          msg('Abusei de bebida, drogas ou comida, prejudicando minha saúde'),
          msg('Desejei ou tentei tirar a própria vida, ou me feri de propósito'),
          msg('Dei mau exemplo e levei alguém a pecar'),
        ],
      },
      {
        id: 'm6',
        title: msg('6º mandamento'),
        subtitle: msg('Não pecar contra a castidade'),
        items: [
          msg('Consumi pornografia'),
          msg('Pratiquei atos impuros sozinho ou com outra pessoa'),
          msg('Tive relações fora do matrimônio'),
          msg('Fui infiel ao meu cônjuge'),
          msg('Usei roupas, conversas ou mensagens para provocar desejos impuros'),
          msg('Usei métodos contraceptivos no matrimônio'),
        ],
      },
      {
        id: 'm7',
        title: msg('7º mandamento'),
        subtitle: msg('Não roubar'),
        items: [
          msg('Roubei ou fiquei com algo que não era meu'),
          msg('Não devolvi algo emprestado ou não paguei uma dívida'),
          msg('Enganei alguém em compras, vendas ou no trabalho'),
          msg('Sonegei impostos ou fraudei documentos'),
          msg('Desperdicei dinheiro ou fui avarento com quem precisava'),
          msg('Danifiquei o que é dos outros ou o que é público'),
          msg('Fui preguiçoso ou desonesto no trabalho ou nos estudos'),
        ],
      },
      {
        id: 'm8',
        title: msg('8º mandamento'),
        subtitle: msg('Não levantar falso testemunho'),
        items: [
          msg('Menti'),
          msg('Falei mal dos outros pelas costas ou espalhei fofocas'),
          msg('Caluniei alguém, atribuindo-lhe o que não fez'),
          msg('Julguei os outros de forma precipitada'),
          msg('Revelei segredos que me foram confiados'),
          msg('Fui hipócrita ou fingi o que não sou'),
        ],
      },
      {
        id: 'm9',
        title: msg('9º mandamento'),
        subtitle: msg('Não desejar a mulher (ou o marido) do próximo'),
        items: [
          msg('Alimentei de propósito pensamentos ou desejos impuros'),
          msg('Desejei uma pessoa casada ou comprometida'),
          msg('Fui infiel em pensamento, consentindo em fantasias com outra pessoa'),
          msg('Procurei conteúdos, conversas ou situações que sabia que despertariam desejos impuros'),
        ],
      },
      {
        id: 'm10',
        title: msg('10º mandamento'),
        subtitle: msg('Não cobiçar as coisas alheias'),
        items: [
          msg('Senti inveja dos bens, do sucesso ou da vida dos outros'),
          msg('Fiquei feliz com o fracasso ou o prejuízo de alguém'),
          msg('Vivi insatisfeito, sempre querendo ter mais'),
          msg('Deixei o desejo de ter coisas tomar o lugar de Deus e da família'),
        ],
      },
    ],
  },
  {
    id: 'igreja',
    title: msg('Mandamentos da Igreja'),
    commandments: [
      {
        id: 'igreja',
        title: msg('Preceitos da Igreja'),
        subtitle: msg('O mínimo que a Igreja pede aos fiéis'),
        items: [
          msg('Não me confessei ao menos uma vez por ano'),
          msg('Não comunguei ao menos na Páscoa'),
          msg('Não fiz jejum e abstinência na Quarta-feira de Cinzas e na Sexta-feira Santa'),
          msg('Não fiz abstinência de carne (ou outra penitência) nas sextas-feiras'),
          msg('Não ajudei a Igreja nas suas necessidades, conforme as minhas possibilidades'),
        ],
      },
    ],
  },
  {
    id: 'capitais',
    title: msg('Pecados capitais'),
    note: msg('São as raízes dos outros pecados. Ver qual deles mais se repete ajuda a saber onde lutar.'),
    commandments: [
      {
        id: 'soberba',
        title: msg('Soberba'),
        subtitle: msg('Achar-se melhor que os outros'),
        items: [
          msg('Achei-me melhor que os outros ou os desprezei'),
          msg('Não aceitei correção nem admiti meus erros'),
          msg('Busquei elogios, aplausos ou ser o centro das atenções'),
        ],
      },
      {
        id: 'avareza',
        title: msg('Avareza'),
        subtitle: msg('Apego exagerado ao dinheiro e às coisas'),
        items: [msg('Fui apegado demais ao dinheiro ou às coisas'), msg('Deixei de ajudar quem precisava, podendo ajudar')],
      },
      {
        id: 'luxuria',
        title: msg('Luxúria'),
        subtitle: msg('Busca desordenada do prazer sexual'),
        items: [msg('Deixei-me dominar pela busca do prazer sexual'), msg('Tratei outra pessoa como objeto de prazer')],
      },
      {
        id: 'ira',
        title: msg('Ira'),
        subtitle: msg('Raiva descontrolada'),
        items: [msg('Tive explosões de raiva ou fui agressivo'), msg('Fui impaciente com as pessoas'), msg('Desejei vingança')],
      },
      {
        id: 'gula',
        title: msg('Gula'),
        subtitle: msg('Excesso na comida e na bebida'),
        items: [msg('Comi ou bebi em excesso'), msg('Desperdicei comida')],
      },
      {
        id: 'inveja',
        title: msg('Inveja'),
        subtitle: msg('Tristeza pelo bem dos outros'),
        items: [msg('Fiquei triste com o bem ou a alegria dos outros'), msg('Diminuí as conquistas de alguém por inveja')],
      },
      {
        id: 'preguica',
        title: msg('Preguiça'),
        subtitle: msg('Descuido das obrigações, inclusive as espirituais'),
        items: [
          msg('Fui preguiçoso nas minhas obrigações de casa, do trabalho ou dos estudos'),
          msg('Deixei a oração e a vida espiritual de lado por comodismo'),
        ],
      },
    ],
  },
];

export const confessionSteps = [
  [msg('Reze ao Espírito Santo'), msg('Peça luz para ver com sinceridade os seus pecados, sem medo e sem desespero.')],
  [msg('Faça o exame'), msg('Marque abaixo o que se aplica a você. Para pecados graves, lembre-se, se puder, de quantas vezes aconteceram.')],
  [msg('Arrependa-se'), msg('Peça perdão a Deus de coração, pelo amor que Ele merece, e não só pelo medo do castigo.')],
  [msg('Faça o propósito'), msg('Decida, com a ajuda de Deus, evitar o pecado e as ocasiões que levam a ele.')],
  [
    msg('Confesse ao padre'),
    msg('Comece com o sinal da cruz e diga: "Padre, dê-me a sua bênção, porque pequei. Minha última confissão foi há [tempo]." Depois conte os pecados com simplicidade.'),
  ],
  [msg('Reze o Ato de Contrição'), msg('Quando o padre pedir, reze o Ato de Contrição (está no fim desta página) e receba a absolvição.')],
  [msg('Cumpra a penitência'), msg('Faça logo a oração ou a ação que o padre indicar, em agradecimento pelo perdão recebido.')],
];

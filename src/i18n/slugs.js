/* ============================================================
   Partes variáveis dos endereços traduzidas por idioma: o slug do
   santo e o id da novena. O código usa sempre o slug em português
   (/home/santos/sao-bento); em inglês o endereço vira
   /en/saints/saint-benedict.
   Uma vez publicados, estes endereços não devem mudar: o Google e
   os links salvos dependem deles. Os antigos (/en/saints/sao-bento)
   são redirecionados com 301 no vercel.json (scripts/check-slugs.mjs
   confere que a lista de redirecionamentos está completa).
   Sem tradução aqui, o slug em português vale também no idioma.
   ============================================================ */

export const PARAM_SLUGS = {
  en: {
    '/home/santos/:slug': {
      slug: {
        'sao-bento': 'saint-benedict',
        'sao-rafael': 'saint-raphael-the-archangel',
        'sao-miguel': 'saint-michael-the-archangel',
        'sao-jose': 'saint-joseph',
        'santo-antonio': 'saint-anthony',
        'santa-rita': 'saint-rita-of-cascia',
        'sao-judas-tadeu': 'saint-jude-thaddeus',
        'santa-luzia': 'saint-lucy',
        'sao-bras': 'saint-blaise',
        'sao-francisco': 'saint-francis-of-assisi',
        'santa-teresinha': 'saint-therese-of-lisieux',
        'sao-carlo-acutis': 'saint-carlo-acutis',
        'sao-joao-batista': 'saint-john-the-baptist',
        'sao-pedro': 'saint-peter',
        'sao-paulo': 'saint-paul',
        'santa-maria-madalena': 'saint-mary-magdalene',
        'santana-e-sao-joaquim': 'saints-anne-and-joachim',
        'sao-sebastiao': 'saint-sebastian',
        'sao-jorge': 'saint-george',
        'sao-lourenco': 'saint-lawrence',
        'santa-cecilia': 'saint-cecilia',
        'santa-monica': 'saint-monica',
        'santo-agostinho': 'saint-augustine',
        'sao-patricio': 'saint-patrick',
        'santa-edwiges': 'saint-hedwig',
        'sao-domingos': 'saint-dominic',
        'santa-clara': 'saint-clare-of-assisi',
        'santo-tomas-de-aquino': 'saint-thomas-aquinas',
        'santa-catarina-de-sena': 'saint-catherine-of-siena',
        'santo-inacio-de-loyola': 'saint-ignatius-of-loyola',
        'sao-francisco-xavier': 'saint-francis-xavier',
        'santa-teresa-de-avila': 'saint-teresa-of-avila',
        'sao-jose-de-anchieta': 'saint-jose-de-anchieta',
        'sao-camilo-de-lelis': 'saint-camillus-de-lellis',
        'sao-vicente-de-paulo': 'saint-vincent-de-paul',
        'sao-frei-galvao': 'saint-frei-galvao',
        'sao-joao-maria-vianney': 'saint-john-vianney',
        'santa-josefina-bakhita': 'saint-josephine-bakhita',
        'sao-padre-pio': 'saint-padre-pio',
        'sao-maximiliano-kolbe': 'saint-maximilian-kolbe',
        'santa-faustina': 'saint-faustina-kowalska',
        'santa-dulce-dos-pobres': 'saint-dulce-of-the-poor',
        'santa-teresa-de-calcuta': 'saint-teresa-of-calcutta',
        'santa-gianna-beretta-molla': 'saint-gianna-beretta-molla',
        'sao-joao-paulo-ii': 'saint-john-paul-ii',
      },
    },
    '/home/novenas/:id': {
      id: {
        'espirito-santo': 'holy-spirit',
        natal: 'christmas',
        aparecida: 'our-lady-of-aparecida',
        'santo-antonio': 'saint-anthony',
      },
    },
  },
};

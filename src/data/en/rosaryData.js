/* ============================================================
   Terço em inglês (mesmos nomes e ids de src/data/rosaryData.js).
   As orações seguem as traduções tradicionais em inglês. Os textos
   que no Brasil são próprios ("Infinitas graças", o oferecimento
   "Divino Jesus" e o agradecimento do terço) não têm versão
   tradicional em inglês: aqui viram uma orientação para rezar com
   as próprias palavras.
   ============================================================ */

import {
  APOSTLES_CREED,
  FATIMA_PRAYER,
  GLORY_BE,
  HAIL_HOLY_QUEEN,
  HAIL_MARY,
  MEMORARE,
  OUR_FATHER,
  SAINT_MICHAEL,
  SIGN_OF_THE_CROSS,
  SUB_TUUM,
  TO_SAINT_JOSEPH,
} from './prayers.js';

export { FATIMA_PRAYER, GLORY_BE, HAIL_HOLY_QUEEN, OUR_FATHER, SIGN_OF_THE_CROSS };

export const HOLY_SPIRIT_INVOCATION = `Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love.
V. Send forth your Spirit and they shall be created.
R. And you shall renew the face of the earth.

Let us pray: O God, who by the light of the Holy Spirit did instruct the hearts of the faithful, grant that by the same Holy Spirit we may be truly wise and ever enjoy his consolations. Through Christ our Lord. Amen.`;

// Sem equivalente tradicional em inglês: orientação, e não oração fixa.
export const THANKSGIVING =
  'Thank Our Lady in your own words for the graces you receive each day, and entrust yourself to her protection. Then pray the Hail, Holy Queen.';

export const ROSARY_THANKS =
  'Thank God in your own words for the grace of having prayed this Rosary, and place each intention you brought today into the hands of Our Lady.';

const ROSARY_PRAYER =
  'Let us pray: O God, whose only-begotten Son, by his life, death and resurrection, has purchased for us the rewards of eternal life; grant, we beseech thee, that, meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise. Through the same Christ our Lord. Amen.';

const LITANY = `Lord, have mercy. Christ, have mercy. Lord, have mercy.
Christ, hear us. Christ, graciously hear us.

God the Father of heaven, have mercy on us.
God the Son, Redeemer of the world, have mercy on us.
God the Holy Spirit, have mercy on us.
Holy Trinity, one God, have mercy on us.

(To each invocation, respond: pray for us.)
Holy Mary,
Holy Mother of God,
Holy Virgin of virgins,
Mother of Christ,
Mother of the Church,
Mother of mercy,
Mother of divine grace,
Mother of hope,
Mother most pure,
Mother most chaste,
Mother inviolate,
Mother undefiled,
Mother most amiable,
Mother most admirable,
Mother of good counsel,
Mother of our Creator,
Mother of our Saviour,
Virgin most prudent,
Virgin most venerable,
Virgin most renowned,
Virgin most powerful,
Virgin most merciful,
Virgin most faithful,
Mirror of justice,
Seat of wisdom,
Cause of our joy,
Spiritual vessel,
Vessel of honour,
Singular vessel of devotion,
Mystical rose,
Tower of David,
Tower of ivory,
House of gold,
Ark of the covenant,
Gate of heaven,
Morning star,
Health of the sick,
Refuge of sinners,
Solace of migrants,
Comfort of the afflicted,
Help of Christians,
Queen of Angels,
Queen of Patriarchs,
Queen of Prophets,
Queen of Apostles,
Queen of Martyrs,
Queen of Confessors,
Queen of Virgins,
Queen of all Saints,
Queen conceived without original sin,
Queen assumed into heaven,
Queen of the most holy Rosary,
Queen of families,
Queen of peace.

Lamb of God, who takest away the sins of the world, spare us, O Lord.
Lamb of God, who takest away the sins of the world, graciously hear us, O Lord.
Lamb of God, who takest away the sins of the world, have mercy on us.

V. Pray for us, O holy Mother of God.
R. That we may be made worthy of the promises of Christ.

Let us pray: Grant, we beseech thee, O Lord God, that we thy servants may enjoy perpetual health of mind and body; and by the glorious intercession of the Blessed Mary, ever Virgin, may we be delivered from present sorrow and enter into eternal joy. Through Christ our Lord. Amen.`;

const TRAD = 'Traditional English translation';

/** Mesmos ids de closingPrayers em src/data/rosaryData.js. */
export const closingPrayers = {
  'oracao-rosario': {
    title: 'Prayer after the Rosary',
    description: 'The prayer of the Church that usually concludes the Rosary.',
    text: ROSARY_PRAYER,
    source: TRAD,
  },
  ladainha: {
    title: 'Litany of Loreto',
    description: 'The Litany of the Blessed Virgin Mary, with the invocations added by recent popes.',
    text: LITANY,
    source: 'Traditional English translation, with the invocations added in 2018 and 2020',
  },
  'sao-miguel': {
    title: 'Prayer to Saint Michael the Archangel',
    description: 'Composed by Pope Leo XIII, it asks for protection in spiritual combat.',
    text: SAINT_MICHAEL,
    source: TRAD,
  },
  'sao-jose': {
    title: 'To thee, O blessed Joseph',
    description: 'Prayer of Leo XIII, traditionally prayed in the month of the Rosary (October).',
    text: TO_SAINT_JOSEPH,
    source: TRAD,
  },
  'lembrai-vos': {
    title: 'Memorare',
    description: 'A confident plea for the intercession of Our Lady.',
    text: MEMORARE,
    source: TRAD,
  },
  'sub-tuum': {
    title: 'Sub Tuum Praesidium',
    description: 'The oldest known Marian prayer (3rd century).',
    text: SUB_TUUM,
    source: TRAD,
  },
  'santo-padre': {
    title: 'For the intentions of the Holy Father',
    description: 'One of the conditions for the plenary indulgence of the Rosary.',
    text: 'Pray 1 Our Father, 1 Hail Mary and 1 Glory Be for the intentions of the Pope.\n\nThe Church grants a plenary indulgence to those who pray the Rosary in a church or oratory, or in a family, religious community or association of the faithful, under the usual conditions: sacramental confession, Eucharistic communion, prayer for the intentions of the Supreme Pontiff and detachment from all sin, even venial.',
  },
  'sinal-final': {
    title: 'Closing Sign of the Cross',
    description: 'End the prayer as you began it.',
    text: SIGN_OF_THE_CROSS,
  },
};

/** Campos do terço tradicional; os passos usam os mesmos ids de src/data/rosaryData.js. */
export const traditional = {
  title: 'Traditional Rosary of Our Lady',
  introduction:
    'The Holy Rosary is a contemplation of the mysteries of salvation through vocal and mental prayer, recommended by the Virgin Mary in several apparitions.',
  steps: {
    'step-1': {
      bead: 'Cross',
      beadBadge: 'Start',
      action: 'Sign of the Cross and invocation of the Holy Spirit',
      summary: 'Make the Sign of the Cross and ask the Holy Spirit to enlighten your prayer.',
      prayerText: `Sign of the Cross:\n${SIGN_OF_THE_CROSS}\n\nInvocation of the Holy Spirit:\n${HOLY_SPIRIT_INVOCATION}`,
    },
    'step-2': {
      bead: 'Cross',
      beadBadge: 'Offering',
      action: 'Offering and thanksgiving',
      summary: 'Offer the Rosary, present your intentions and give thanks for the main graces you have received.',
      prayerText:
        'In your own words, offer this Rosary to God, meditating on the mysteries of our redemption, and ask, through the intercession of the Virgin Mary, for the grace to pray it well.\n\nThen name your intentions [peace in the world, your family, the sick...] and give thanks for the graces you have received [health, work, a prayer answered...].',
    },
    'step-3': {
      bead: 'Cross',
      beadBadge: 'Creed',
      action: "I believe (Apostles' Creed)",
      summary: 'Holding the crucifix, profess the Catholic faith by praying the Creed.',
      prayerText: APOSTLES_CREED,
    },
    'step-4': {
      bead: 'Large bead',
      beadBadge: 'Our Father',
      action: 'Opening Our Father',
      summary: 'On the first large bead after the cross, pray 1 Our Father.',
      prayerText: OUR_FATHER,
    },
    'step-5': {
      bead: 'Small beads (3x)',
      beadBadge: 'Hail Mary',
      action: 'Three Hail Marys',
      summary: 'On the next three small beads, pray one Hail Mary on each, asking for an increase of Faith, Hope and Charity.',
      prayerText: `1. For an increase of Faith\n2. For an increase of Hope\n3. For an increase of Charity\n\n${HAIL_MARY}`,
    },
    'step-6': {
      bead: 'Space / bead',
      beadBadge: 'Glory Be',
      action: 'Glory Be',
      summary: 'After the three Hail Marys, pray the Glory Be.',
      prayerText: GLORY_BE,
    },
    'step-7': {
      bead: 'Medal / decades (5x)',
      beadBadge: 'Meditation',
      action: 'Announcing the Mysteries and the 5 decades',
      summary:
        'In each of the 5 decades: announce the mystery and make a petition or offering for that decade; then pray 1 Our Father, 10 Hail Marys, 1 Glory Be and the Fatima Prayer.',
      prayerText: `For each of the 5 decades:\n\n1. Announce the mystery and present a petition or offering just for that decade (e.g. "I offer this decade for my mother's health").\n2. Pray 1 Our Father (on the large bead).\n3. Pray 10 Hail Marys (on the 10 small beads).\n4. Pray 1 Glory Be.\n5. Pray the Fatima Prayer: "${FATIMA_PRAYER}"`,
    },
    'step-8': {
      bead: 'Medal / closing',
      beadBadge: 'Closing',
      action: 'Final thanksgiving and Hail, Holy Queen',
      summary:
        'When you finish the 5 decades, give thanks for having prayed, entrust your intentions to the hands of Our Lady and pray the Hail, Holy Queen.',
      prayerText: `Thanksgiving:\n${ROSARY_THANKS}\n\nHail, Holy Queen:\n${HAIL_HOLY_QUEEN}`,
    },
  },
};

export const nordic = {
  title: 'Nordic Rosary (Rosary of Clauses)',
  introduction:
    'A meditative tradition from northern Europe in which a phrase of biblical contemplation (a clause) is added in the middle of each Hail Mary, after the name of Jesus.',
};

/**
 * Oferecimento do terço com as intenções escolhidas: em inglês não há
 * texto tradicional, então são palavras sugeridas, a partir do offerFor
 * de cada intenção (src/data/en/rosaryIntentions.js).
 */
export function buildOffering(list) {
  const end = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);
  const parts = list.map((it, i) => `${i === 0 ? 'I offer it especially' : 'I also offer it'} ${end(it.offerFor)}`);
  return [
    'Suggested words: Lord Jesus, I offer you this Rosary, meditating on the mysteries of our redemption.',
    ...parts,
    'Through the intercession of the Virgin Mary, Mother of God and our Mother, grant me the grace to pray it well. Amen.',
  ].join(' ');
}

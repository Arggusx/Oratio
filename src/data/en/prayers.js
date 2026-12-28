/* ============================================================
   Orações em inglês. Mesmo id de src/data/prayers.js.
   Quando existe tradução tradicional ou aprovada, é ela que vale
   (source diz de onde vem). As orações de devoção popular e as
   escritas para o site, sem versão tradicional em inglês, foram
   traduzidas do português pelo próprio site (source: OURS).
   As que não estão aqui aparecem em português, com um aviso.
   Fica de fora o Confiteor da ICEL, que depende de licença.
   ============================================================ */

const TRAD = 'Traditional English translation';
const OURS = 'Translated from the Portuguese devotional text by Oratio Daily';

export const SIGN_OF_THE_CROSS = 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.';
export const OUR_FATHER =
  'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.';
export const HAIL_MARY =
  'Hail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.';
export const GLORY_BE =
  'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.';
export const APOSTLES_CREED =
  'I believe in God, the Father almighty, Creator of heaven and earth; and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried. He descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.';
export const FATIMA_PRAYER =
  'O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to heaven, especially those in most need of thy mercy.';
export const HAIL_HOLY_QUEEN =
  'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. V. Pray for us, O holy Mother of God. R. That we may be made worthy of the promises of Christ. Amen.';
export const MEMORARE =
  'Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thine intercession was left unaided. Inspired by this confidence, I fly unto thee, O Virgin of virgins, my Mother; to thee do I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy mercy hear and answer me. Amen.';
export const SUB_TUUM =
  'We fly to thy protection, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin. Amen.';
export const SAINT_MICHAEL =
  'Saint Michael the Archangel, defend us in battle; be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, thrust into hell Satan and all the evil spirits who prowl about the world seeking the ruin of souls. Amen.';
export const TO_SAINT_JOSEPH =
  'To thee, O blessed Joseph, do we have recourse in our tribulation, and having implored the help of thy most holy Spouse, we confidently invoke thy patronage also. Through that charity which bound thee to the Immaculate Virgin Mother of God, and through the paternal love with which thou didst embrace the Child Jesus, we humbly beg thee graciously to regard the inheritance which Jesus Christ has purchased by his Blood, and with thy power and strength to aid us in our necessities.\n\nO most watchful guardian of the Holy Family, defend the chosen children of Jesus Christ; O most loving father, ward off from us every contagion of error and corrupting influence; O our most mighty protector, be propitious to us and from heaven assist us in our struggle with the power of darkness; and as once thou didst rescue the Child Jesus from deadly peril, so now protect God’s holy Church from the snares of the enemy and from all adversity. Shield, too, each one of us by thy constant protection, so that, supported by thy example and thy aid, we may be able to live piously, to die in holiness, and to obtain eternal happiness in heaven. Amen.';
export const ETERNAL_REST =
  'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May they rest in peace. Amen.';

export const prayers = {
  'sinal-da-cruz': { title: 'Sign of the Cross', text: SIGN_OF_THE_CROSS, source: TRAD },
  'pai-nosso': { title: 'Our Father', text: OUR_FATHER, source: TRAD },
  'gloria-ao-pai': { title: 'Glory Be', text: GLORY_BE, source: TRAD },
  credo: { title: "Apostles' Creed", text: APOSTLES_CREED, source: TRAD },
  'ato-de-contricao': {
    title: 'Act of Contrition',
    text: 'O my God, I am heartily sorry for having offended thee, and I detest all my sins because of thy just punishments, but most of all because they offend thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of thy grace, to sin no more and to avoid the near occasions of sin. Amen.',
    source: 'Traditional English prayer (Baltimore Catechism)',
  },
  'ato-de-fe': {
    title: 'Act of Faith',
    text: 'O my God, I firmly believe that thou art one God in three divine Persons, Father, Son and Holy Spirit; I believe that thy divine Son became man and died for our sins, and that he will come to judge the living and the dead. I believe these and all the truths which the holy Catholic Church teaches, because thou hast revealed them, who canst neither deceive nor be deceived. Amen.',
    source: 'Traditional English prayer (Baltimore Catechism)',
  },
  'ato-de-esperanca': {
    title: 'Act of Hope',
    text: 'O my God, relying on thy infinite goodness and promises, I hope to obtain pardon of my sins, the help of thy grace, and life everlasting, through the merits of Jesus Christ, my Lord and Redeemer. Amen.',
    source: 'Traditional English prayer (Baltimore Catechism)',
  },
  'ato-de-caridade': {
    title: 'Act of Love',
    text: 'O my God, I love thee above all things, with my whole heart and soul, because thou art all good and worthy of all love. I love my neighbor as myself for the love of thee. I forgive all who have injured me, and ask pardon of all whom I have injured. Amen.',
    source: 'Traditional English prayer (Baltimore Catechism)',
  },
  'ave-maria': { title: 'Hail Mary', text: HAIL_MARY, source: TRAD },
  'salve-rainha': { title: 'Hail, Holy Queen', text: HAIL_HOLY_QUEEN, source: TRAD },
  angelus: {
    title: 'The Angelus',
    text: 'V. The Angel of the Lord declared unto Mary. R. And she conceived of the Holy Spirit.\n\nHail Mary…\n\nV. Behold the handmaid of the Lord. R. Be it done unto me according to thy word.\n\nHail Mary…\n\nV. And the Word was made flesh. R. And dwelt among us.\n\nHail Mary…\n\nV. Pray for us, O holy Mother of God. R. That we may be made worthy of the promises of Christ.\n\nLet us pray: Pour forth, we beseech thee, O Lord, thy grace into our hearts; that we, to whom the incarnation of Christ, thy Son, was made known by the message of an angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.',
    source: TRAD,
  },
  magnificat: {
    title: 'Magnificat',
    text: 'My soul doth magnify the Lord. And my spirit hath rejoiced in God my Saviour. Because he hath regarded the humility of his handmaid; for behold from henceforth all generations shall call me blessed. Because he that is mighty hath done great things to me; and holy is his name. And his mercy is from generation unto generations, to them that fear him. He hath shewed might in his arm: he hath scattered the proud in the conceit of their heart. He hath put down the mighty from their seat, and hath exalted the humble. He hath filled the hungry with good things; and the rich he hath sent empty away. He hath received Israel his servant, being mindful of his mercy: as he spoke to our fathers, to Abraham and to his seed for ever.',
    source: 'Luke 1:46-55, Douay-Rheims Bible (public domain)',
  },
  'regina-caeli': {
    title: 'Regina Caeli',
    text: 'Queen of Heaven, rejoice, alleluia. For he whom you did merit to bear, alleluia, has risen, as he said, alleluia. Pray for us to God, alleluia. V. Rejoice and be glad, O Virgin Mary, alleluia. R. For the Lord has truly risen, alleluia.',
    source: TRAD,
  },
  'lembrai-vos': { title: 'Memorare', text: MEMORARE, source: TRAD },
  'a-vossa-protecao': { title: 'Sub Tuum Praesidium', text: SUB_TUUM, source: TRAD },
  'oracao-ao-espirito-santo': {
    title: 'Come, Holy Spirit',
    text: 'Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love. V. Send forth your Spirit and they shall be created. R. And you shall renew the face of the earth. Let us pray: O God, who by the light of the Holy Spirit did instruct the hearts of the faithful, grant that by the same Holy Spirit we may be truly wise and ever enjoy his consolations. Through Christ our Lord. Amen.',
    source: TRAD,
  },
  'oracao-de-sao-francisco': {
    title: 'Peace Prayer of Saint Francis',
    text: 'Lord, make me an instrument of your peace. Where there is hatred, let me sow love; where there is injury, pardon; where there is discord, union; where there is doubt, faith; where there is error, truth; where there is despair, hope; where there is sadness, joy; where there is darkness, light.\n\nO divine Master, grant that I may not so much seek to be consoled as to console; to be understood as to understand; to be loved as to love. For it is in giving that we receive; it is in pardoning that we are pardoned; and it is in dying that we are born to eternal life. Amen.',
    source: 'Traditional English translation (French original, 1912)',
  },
  'oracao-ao-anjo-da-guarda': {
    title: 'Prayer to the Guardian Angel',
    text: "Angel of God, my guardian dear, to whom God's love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.",
    source: 'Traditional English prayer',
  },
  'sao-miguel-arcanjo': { title: 'Saint Michael the Archangel', text: SAINT_MICHAEL, source: 'Prayer of Pope Leo XIII, traditional English translation' },
  'jaculatoria-de-fatima': { title: 'Fatima Prayer', text: FATIMA_PRAYER, source: 'Prayer taught at Fatima (1917), traditional English translation' },
  'alma-de-cristo': {
    title: 'Anima Christi',
    text: 'Soul of Christ, sanctify me. Body of Christ, save me. Blood of Christ, inebriate me. Water from the side of Christ, wash me. Passion of Christ, strengthen me. O good Jesus, hear me. Within thy wounds hide me. Suffer me not to be separated from thee. From the malicious enemy defend me. In the hour of my death call me, and bid me come unto thee, that with thy saints I may praise thee for ever and ever. Amen.',
    source: TRAD,
  },
  'comunhao-espiritual': {
    title: 'Spiritual Communion',
    text: 'My Jesus, I believe that you are present in the Most Holy Sacrament. I love you above all things, and I desire to receive you into my soul. Since I cannot at this moment receive you sacramentally, come at least spiritually into my heart. I embrace you as if you were already there and unite myself wholly to you. Never permit me to be separated from you. Amen.',
    source: 'Prayer of Saint Alphonsus Liguori, traditional English translation',
  },
  'jesus-eu-confio-em-vos': { title: 'Jesus, I trust in you', text: 'Jesus, I trust in you.', source: 'Divine Mercy devotion (Saint Faustina)' },
  'pelas-almas-do-purgatorio': { title: 'For the souls in Purgatory', text: ETERNAL_REST, source: TRAD },
  'oracao-de-sao-bento': {
    title: 'Prayer of Saint Benedict (Vade retro)',
    text: 'May the holy Cross be my light; let not the dragon be my guide. Begone, Satan! Never suggest vain things to me. What you offer me is evil; drink the poison yourself.',
    source: 'Traditional English translation of the Saint Benedict Medal',
  },
  'a-vos-sao-jose': { title: 'To thee, O blessed Joseph (Leo XIII)', text: TO_SAINT_JOSEPH, source: 'Prayer of Pope Leo XIII (1889), traditional English translation' },
  'oracao-a-sao-judas-tadeu': {
    title: 'Prayer to Saint Jude',
    text: 'Most holy Apostle, Saint Jude, faithful servant and friend of Jesus, the name of the traitor who delivered thy beloved Master into the hands of his enemies has caused thee to be forgotten by many, but the Church honors and invokes thee universally as the patron of hopeless cases, of things almost despaired of. Pray for me, who am so miserable. Make use, I implore thee, of that particular privilege accorded to thee, to bring visible and speedy help where help is almost despaired of. Come to mine assistance in this great need, that I may receive the consolation and succor of heaven in all my necessities, tribulations and sufferings, particularly [make your request here], and that I may praise God with thee and all the elect throughout eternity. I promise thee, O blessed Saint Jude, to be ever mindful of this great favor, and I will never cease to honor thee as my special and powerful patron. Amen.',
    source: TRAD,
  },
  'oferecimento-do-dia': {
    title: 'Morning Offering',
    text: 'O Jesus, through the Immaculate Heart of Mary, I offer you my prayers, works, joys and sufferings of this day for all the intentions of your Sacred Heart, in union with the Holy Sacrifice of the Mass throughout the world, in reparation for my sins, for the intentions of all our associates, and in particular for the intention of the Holy Father this month. Amen.',
    source: 'Traditional prayer of the Apostleship of Prayer (Pope’s Worldwide Prayer Network)',
    note: 'Traditional prayer of the Apostleship of Prayer (Pope’s Worldwide Prayer Network).',
  },
  'bencao-da-mesa': {
    title: 'Grace before meals',
    text: 'Bless us, O Lord, and these thy gifts, which we are about to receive from thy bounty. Through Christ our Lord. Amen.',
    source: TRAD,
  },
  'acao-de-gracas-refeicao': {
    title: 'Grace after meals',
    text: 'We give thee thanks, almighty God, for all thy benefits, who livest and reignest for ever and ever. Amen.\n\nV. May the souls of the faithful departed, through the mercy of God, rest in peace.\nR. Amen.',
    source: TRAD,
  },
  'oracao-antes-de-dormir': {
    title: 'Before sleep (Compline)',
    text: 'Into your hands, O Lord, I commend my spirit.\n\nSave us, O Lord, while waking, and guard us while sleeping, that we may watch with Christ and rest in peace.\n\nVisit, we beseech you, O Lord, this dwelling, and drive far from it all snares of the enemy; let your holy angels dwell herein to keep us in peace, and may your blessing be upon us always. Through Christ our Lord. Amen.\n\nMay the almighty Lord grant us a quiet night and a perfect end. Amen.',
    source: 'Traditional English translation of Compline (Roman Breviary)',
    note: 'Excerpts from Compline, the last prayer of the day in the Liturgy of the Hours.',
  },
  // Roteiro (não é uma oração com texto fixo): traduzido como orientação.
  'exame-de-consciencia': {
    title: 'Evening examination of conscience',
    text: '1. Place yourself in the presence of God and give thanks for the gifts you received today.\n2. Ask for the light of the Holy Spirit to see your day honestly.\n3. Go over the day: where did you love God and your neighbor? Where did you fail?\n4. Ask forgiveness for your faults, trusting in God’s mercy.\n5. Make a concrete resolution for tomorrow.',
    note: 'A short guide inspired by the examen of Saint Ignatius of Loyola. End with the Act of Contrition.',
  },
  // Orações dos santos (página de cada santo).
  'sao-jose': {
    title: 'Saint Joseph',
    text: 'Glorious Saint Joseph, foster father of Jesus and most chaste spouse of the Virgin Mary, pray for us. Obtain for us the grace to live with faith, purity and faithfulness, and help us to do the will of God in our lives. Amen.',
    source: OURS,
  },
  'santo-antonio': {
    title: 'Saint Anthony',
    text: 'Glorious Saint Anthony, who received from God the power to find lost things, help me to find again the grace of God and to live according to his will. Intercede for me in my needs. Amen.',
    source: OURS,
  },
  'santa-rita-de-cassia': {
    title: 'Saint Rita of Cascia',
    text: 'O powerful Saint Rita, called the Saint of the impossible, advocate of desperate cases, come to my aid in this affliction. Obtain for me from God the grace to accept his will and to persevere in faith. Amen.',
    source: OURS,
  },
  'santa-teresinha-do-menino-jesus': {
    title: 'Saint Thérèse of the Child Jesus',
    text: 'Saint Thérèse, who promised to let fall a shower of roses upon the earth, obtain for me simplicity, trust and love, to follow Jesus along the little way of each day. Amen.',
    source: OURS,
  },
  'sao-carlo-acutis': {
    title: 'Prayer to Saint Carlo Acutis',
    text: 'Saint Carlo Acutis, who made the Eucharist your highway to Heaven, teach me to love Jesus present in the Blessed Sacrament and to live the faith with joy in the midst of today’s world. Help me not to be a copy of anyone, but the original that God dreamed for me. Intercede for my health, my studies and my work [make your request here], so that everything may serve the glory of God. Amen.',
    source: OURS,
  },
  'sao-carlo-acutis-tecnologia': {
    title: 'Before using the internet and the computer',
    text: 'Saint Carlo Acutis, who used the computer to bring people to Jesus, help me to use the internet and technology with wisdom and balance. May my work in front of the screen be honest and well done, may I not waste time on what draws me away from God, and may my words online build up and not tear down. Amen.',
    source: OURS,
  },
  'oracao-a-sao-bento': {
    title: 'Prayer to Saint Benedict',
    text: 'O glorious patriarch Saint Benedict, who always showed compassion to those in need, grant that we too, having recourse to your powerful intercession, may obtain help in all our afflictions. May peace and tranquility reign in our families; may all misfortunes, both bodily and spiritual, be kept far from us, especially sin. Obtain from the Lord the grace we ask of you [make your request here] and, at the end of our earthly life, may we go to praise God with you in Paradise. Amen.',
    source: OURS,
    note: 'A popular devotional prayer; the wording may vary from place to place.',
  },
  'oracao-a-sao-rafael': {
    title: 'Prayer to Saint Raphael the Archangel',
    text: 'Glorious Saint Raphael the Archangel, who accompanied young Tobiah on his journey, delivering him from all dangers, and healed the blindness of his father, Tobit, be also my guide and companion. Protect me on the paths of life, heal the infirmities of my body and soul, and help me to do the will of God in all things. Present my prayers to the Lord, you who stand before his throne. Amen.',
    source: OURS,
    note: 'A popular devotional prayer; the wording may vary from place to place.',
  },
  'sao-rafael-encontros': {
    title: 'Saint Raphael, angel of happy meetings',
    text: 'O Raphael, angel of happy meetings, lead us by the hand towards those we are looking for, and those who are looking for us. May all our steps be guided by your light and transfigured by your joy.\n\nAngel guide of Tobiah, lay the request we now make to you at the feet of him on whose unveiled face you are privileged to gaze: [make your request here, such as finding a spouse according to the heart of God].\n\nLonely and tired, crushed by the separations and sorrows of earth, we feel the need of calling to you and of pleading for the protection of your wings, so that we may not be as strangers in the province of joy. Remember the weak, you who are strong, you whose home lies beyond the region of thunder, in a land that is always peaceful, always serene and bright with the glory of God. Amen.',
    source: 'Traditional prayer to Saint Raphael, English version adapted by Oratio Daily',
    note: 'A traditional prayer to Saint Raphael as patron of meetings, prayed by those who ask God for a spouse.',
  },
  'responsorio-santo-antonio': {
    title: 'Responsory of Saint Anthony (Si quaeris)',
    text: 'If, then, you ask for miracles,\nturn to Saint Anthony:\ndeath, error, calamity,\nthe devil and leprosy flee.\n\nThe sick are raised up and healed,\nthe sea obeys, fetters break;\nthe young and old\nask for and recover lost things.\n\nDangers vanish, needs cease;\nlet those who have known it say so,\nlet the people of Padua tell it.\n\nGlory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.\n\nV. Pray for us, blessed Anthony.\nR. That we may be made worthy of the promises of Christ.',
    source: 'Responsory of Saint Bonaventure (Si quaeris miracula), traditional English translation',
    note: 'Traditionally prayed to find lost things.',
  },
  'oracao-a-santa-luzia': {
    title: 'Prayer to Saint Lucy',
    text: 'O Saint Lucy, who preferred to lose your life rather than deny your faith in Jesus Christ, obtain for us from God the grace to keep healthy the eyes of the body and, even more, the eyes of the soul, so that we may always see the light of truth. Protect our sight and heal our eyes [make your request here], so that, free from all evil, we may one day contemplate the eternal light in Heaven. Saint Lucy, pray for us. Amen.',
    source: OURS,
    note: 'A popular devotional prayer; the wording may vary from place to place.',
  },
  'bencao-de-sao-bras': {
    title: 'Blessing of Saint Blaise',
    text: 'Through the intercession of Saint Blaise, bishop and martyr, may God deliver you from every disease of the throat and from every other illness. In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    source: 'Formula of the Roman Ritual (Benedictio Sancti Blasii), traditional English translation',
    note: 'The blessing of throats given by the priest on February 3, with two crossed candles. Outside the celebration, it may be said as a personal prayer.',
  },
};

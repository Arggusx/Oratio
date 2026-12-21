/* ============================================================
   Mistérios do terço em inglês (mesmas chaves e ids de
   src/data/mysteries.js). Os nomes seguem a forma tradicional em
   inglês. As cláusulas do Rosário Nórdico seguem a forma usual em
   inglês das cláusulas do rosário alemão ("Gesätze"), em que a
   tradição nórdica se baseia.
   ============================================================ */

export const mysteries = {
  gozosos: {
    title: 'Joyful Mysteries',
    day: 'Mondays and Saturdays',
    extraDay: 'Sundays of Advent',
    mysteries: [
      { id: 1, name: '1st Mystery: The Annunciation', text: 'The Annunciation of the angel Gabriel to Mary and the Incarnation of the Word in her most pure womb.', clause: '– whom you, O Virgin, conceived by the Holy Spirit –' },
      { id: 2, name: '2nd Mystery: The Visitation', text: 'The Visitation of Our Lady to her cousin Saint Elizabeth.', clause: '– whom you, O Virgin, carried to Elizabeth –' },
      { id: 3, name: '3rd Mystery: The Nativity', text: 'The birth of Jesus in the stable at Bethlehem.', clause: '– whom you, O Virgin, brought forth in Bethlehem –' },
      { id: 4, name: '4th Mystery: The Presentation', text: 'The Presentation of the Child Jesus in the Temple.', clause: '– whom you, O Virgin, presented in the Temple –' },
      { id: 5, name: '5th Mystery: The Finding in the Temple', text: 'The finding of the Child Jesus in the Temple among the teachers.', clause: '– whom you, O Virgin, found again in the Temple –' },
    ],
  },
  luminosos: {
    title: 'Luminous Mysteries',
    day: 'Thursdays',
    extraDay: '',
    mysteries: [
      { id: 1, name: '1st Mystery: The Baptism of the Lord', text: 'The Baptism of Jesus in the Jordan.', clause: '– who was baptized in the Jordan –' },
      { id: 2, name: '2nd Mystery: The Wedding at Cana', text: 'Jesus revealing himself at the wedding at Cana.', clause: '– who revealed himself at the wedding at Cana –' },
      { id: 3, name: '3rd Mystery: The Proclamation of the Kingdom', text: 'The proclamation of the Kingdom of God and the call to conversion.', clause: '– who proclaimed the Kingdom of God –' },
      { id: 4, name: '4th Mystery: The Transfiguration', text: 'The Transfiguration of Jesus on Mount Tabor.', clause: '– who was transfigured on the mountain –' },
      { id: 5, name: '5th Mystery: The Institution of the Eucharist', text: 'The institution of the Eucharist at the Last Supper.', clause: '– who gave us the Eucharist –' },
    ],
  },
  dolorosos: {
    title: 'Sorrowful Mysteries',
    day: 'Tuesdays and Fridays',
    extraDay: 'Sundays of Lent',
    mysteries: [
      { id: 1, name: '1st Mystery: The Agony in the Garden', text: 'The agony of Jesus in the Garden of Olives.', clause: '– who sweat blood for us –' },
      { id: 2, name: '2nd Mystery: The Scourging at the Pillar', text: 'The scourging of Jesus bound to the pillar.', clause: '– who was scourged for us –' },
      { id: 3, name: '3rd Mystery: The Crowning with Thorns', text: 'The crowning of Jesus with thorns.', clause: '– who was crowned with thorns for us –' },
      { id: 4, name: '4th Mystery: The Carrying of the Cross', text: 'Jesus carrying the heavy cross to Calvary.', clause: '– who carried the heavy cross for us –' },
      { id: 5, name: '5th Mystery: The Crucifixion and Death', text: 'The crucifixion and death of Jesus.', clause: '– who was crucified for us –' },
    ],
  },
  gloriosos: {
    title: 'Glorious Mysteries',
    day: 'Wednesdays and Sundays',
    extraDay: 'Easter Season',
    mysteries: [
      { id: 1, name: '1st Mystery: The Resurrection', text: 'The Resurrection of Jesus Christ.', clause: '– who rose from the dead –' },
      { id: 2, name: '2nd Mystery: The Ascension', text: 'The Ascension of Jesus into heaven.', clause: '– who ascended into heaven –' },
      { id: 3, name: '3rd Mystery: The Descent of the Holy Spirit', text: 'The descent of the Holy Spirit upon Mary and the Apostles.', clause: '– who sent us the Holy Spirit –' },
      { id: 4, name: '4th Mystery: The Assumption', text: 'The Assumption of Our Lady into heaven.', clause: '– who took you, O Virgin, up into heaven –' },
      { id: 5, name: '5th Mystery: The Coronation', text: 'The Coronation of Our Lady as Queen of Heaven and Earth.', clause: '– who crowned you, O Virgin, in heaven –' },
    ],
  },
};

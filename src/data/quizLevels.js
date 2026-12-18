// Os quizzes do caminho de cada ilha, do mais fácil ao mais difícil. Fica separado do banco de perguntas
// (data/quizBank.js) para as trilhas usarem sem carregar todas as perguntas no pacote principal do site.
// "levels" diz de quais dificuldades vêm as perguntas; "size" é quantas o quiz sorteia do banco da ilha;
// "pass" é quantas precisa acertar para seguir. Cada parada sobe um degrau de dificuldade, e o desafio final
// mistura as duas mais difíceis.
import { msg } from '../i18n/msg.js';

export const LEVELS = [
  { id: 1, title: msg('Quiz 1 · fácil'), icon: 'pergunta', levels: [1], size: 5, pass: 4 },
  { id: 2, title: msg('Quiz 2 · médio'), icon: 'pergunta', levels: [2], size: 5, pass: 4 },
  { id: 3, title: msg('Quiz 3 · difícil'), icon: 'pergunta', levels: [3], size: 6, pass: 4 },
  { id: 4, title: msg('Quiz 4 · muito difícil'), icon: 'pergunta', levels: [4], size: 5, pass: 3 },
  { id: 5, title: msg('Desafio final'), icon: 'coroa', levels: [3, 4], size: 8, pass: 6 },
];

export const DIFFICULTY_LABEL = { 1: msg('fácil'), 2: msg('médio'), 3: msg('difícil'), 4: msg('muito difícil') };

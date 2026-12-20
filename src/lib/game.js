import QUESTIONS from '../data/questions.json';
import { SUB_TO_CAT } from '../data/categories.js';

export const ALL_QUESTIONS = QUESTIONS.map(q => ({ ...q, cat: SUB_TO_CAT[q.sub] }));

export const MODES = {
  lightning: { name: 'Lightning round', blurb: '10 questions, 10 seconds each. Faster answers score more.', count: 10, perQuestion: 10, writeBonusTime: 5 },
  trial: { name: 'Time trial', blurb: '60 seconds on the clock. Answer as many as you can; misses cost 5 seconds.', total: 60, penalty: 5 }
};

export const DIFFS = ['easy', 'medium', 'hard'];
export const DIFF_MULT = { easy: 1, medium: 1.5, hard: 2 };
export const WRITE_MULT = 1.25;   // typing is harder than picking
export const ANSWER_TYPES = { choice: 'Multiple choice', write: 'Write-in', mix: 'Mixed' };

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function poolFor({ cat, sub }) {
  return ALL_QUESTIONS.filter(q => (cat === 'all' || q.cat === cat) && (sub === 'all' || q.sub === sub));
}

// Questions at the chosen difficulty come first; neighbours fill in when a subcategory runs short.
export function buildDeck(setup) {
  const pool = poolFor(setup);
  const order = setup.diff === 'easy' ? ['easy', 'medium', 'hard']
    : setup.diff === 'hard' ? ['hard', 'medium', 'easy'] : ['medium', 'easy', 'hard'];
  return order.flatMap(d => shuffle(pool.filter(q => q.d === d)));
}

export function answerTypeFor(setupType) {
  return setupType === 'mix' ? (Math.random() < 0.5 ? 'choice' : 'write') : setupType;
}

export function choicesFor(q) {
  return shuffle([q.a, ...q.wrong]);
}

// Streak multiplier: x1 for the first right answer, +0.25 per extra in a row, capped at x2.
export const streakMult = streak => 1 + Math.min(Math.max(streak - 1, 0), 4) * 0.25;

export function pointsFor({ mode, q, kind, secondsLeft = 0, streak }) {
  const base = mode === 'lightning' ? 100 + Math.round(secondsLeft * 10) : 100;
  const mult = DIFF_MULT[q.d] * (kind === 'write' ? WRITE_MULT : 1) * streakMult(streak);
  return Math.round(base * mult);
}

export const boardKey = (mode, diff) => `${mode}:${diff}`;

// Player profile, settings and stats, kept in this browser.
// Versioned key so a future shape change can migrate old saves instead of dropping them.
const KEY = 'trivia-bug:v1';

const blank = () => ({
  name: '',
  setup: { mode: 'lightning', diff: 'easy', type: 'choice', cat: 'all', sub: 'all' },
  games: [],          // newest first, capped
  cats: {},           // { [catId]: { right, total } }
  bests: {}           // { 'lightning:easy': score }
});

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return { ...blank(), ...saved, setup: { ...blank().setup, ...saved.setup } };
  } catch { /* private mode or corrupt: start fresh */ }
  return blank();
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

export function recordGame(state, game) {
  const cats = { ...state.cats };
  for (const r of game.log) {
    const c = cats[r.cat] || { right: 0, total: 0 };
    cats[r.cat] = { right: c.right + (r.ok ? 1 : 0), total: c.total + 1 };
  }
  const key = `${game.mode}:${game.diff}`;
  const prevBest = state.bests[key] ?? 0;
  const summary = {
    mode: game.mode, diff: game.diff, type: game.type, cat: game.cat, sub: game.sub,
    score: game.score, right: game.right, total: game.total, bestStreak: game.bestStreak, at: Date.now()
  };
  return {
    next: {
      ...state,
      cats,
      games: [summary, ...state.games].slice(0, 200),
      bests: { ...state.bests, [key]: Math.max(prevBest, game.score) }
    },
    isBest: game.score > prevBest && game.score > 0
  };
}

export function totals(state) {
  const g = state.games;
  const right = g.reduce((s, x) => s + x.right, 0);
  const total = g.reduce((s, x) => s + x.total, 0);
  return {
    games: g.length,
    right,
    total,
    accuracy: total ? Math.round((right / total) * 100) : 0,
    bestStreak: g.reduce((m, x) => Math.max(m, x.bestStreak), 0)
  };
}

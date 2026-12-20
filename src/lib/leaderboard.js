// Leaderboard adapter.
// The UI only calls `leaderboard.top()` and `leaderboard.submit()`, both async.
// Today they read and write this browser's storage. To go global, write a remote adapter
// with the same two methods (e.g. Supabase or a small API on the subdomain) and swap it in below.

const KEY = 'trivia-bug:boards:v1';
const KEEP = 50;

// Sample rivals so a fresh board isn't empty. Marked `sample` and labelled in the UI.
const SAMPLE_NAMES = ['Mo', 'Priya', 'Jun', 'Tess', 'Ravi', 'Ola', 'Kit'];
const SAMPLE_BASE = { lightning: 1400, trial: 1200 };
const DIFF_SCALE = { easy: 1, medium: 1.45, hard: 1.9 };
function samples(mode, diff) {
  return SAMPLE_NAMES.map((name, i) => ({
    name,
    score: Math.round((SAMPLE_BASE[mode] * DIFF_SCALE[diff] * (1 - i * 0.11)) / 10) * 10,
    at: 0,
    sample: true
  }));
}

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const write = b => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* ignore */ } };

export const localLeaderboard = {
  async top(mode, diff, limit = 10) {
    const mine = read()[`${mode}:${diff}`] || [];
    return [...mine, ...samples(mode, diff)].sort((a, b) => b.score - a.score).slice(0, limit);
  },
  async submit(mode, diff, entry) {
    const boards = read();
    const key = `${mode}:${diff}`;
    const list = [...(boards[key] || []), entry].sort((a, b) => b.score - a.score).slice(0, KEEP);
    write({ ...boards, [key]: list });
    const all = [...list, ...samples(mode, diff)].sort((a, b) => b.score - a.score);
    return { rank: all.findIndex(e => e === entry || (e.at === entry.at && e.name === entry.name)) + 1 };
  }
};

export const leaderboard = localLeaderboard;

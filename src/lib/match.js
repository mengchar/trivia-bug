// Write-in answer matching.
// Forgiving on case, accents, punctuation, leading articles, number words and small typos;
// strict on numbers, so "1969" never matches "1968".

const NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20
};

export function normalize(s) {
  let t = String(s ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
    .replace(/&/g, ' and ')
    .replace(/(\d),(\d)/g, '$1.$2')       // 42,2 -> 42.2
    .replace(/[-–—_/]/g, ' ')
    .replace(/[^a-z0-9. ]/g, '')
    .replace(/\.(?!\d)|(?<!\d)\./g, '')   // keep only decimal points
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an) /, '');
  return t.split(' ').map(w => (w in NUMBER_WORDS ? String(NUMBER_WORDS[w]) : w)).join(' ');
}

export function distance(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// Typo budget grows with answer length; short answers and anything numeric must be exact.
const budget = s => (/\d/.test(s) ? 0 : s.length >= 9 ? 2 : s.length >= 5 ? 1 : 0);

export function isMatch(input, question) {
  const given = normalize(input);
  if (!given) return false;
  return [question.a, ...(question.alts || [])].some(ans => {
    const target = normalize(ans);
    return given === target || distance(given, target) <= budget(target);
  });
}

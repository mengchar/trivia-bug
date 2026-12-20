// Path for the hand-painted "scribble fill": thick strokes going back and forth on a
// diagonal (about 35° off vertical), like quick hatching. All values are px, in the
// element's padding box (0,0 → w,h).
// The strokes overlap, so the fill is solid inside. At the edges it is imperfect:
// some stroke ends spill past the border (up to `over` px beyond the padding box),
// some stop at it, and some stop short, leaving a gap. Gaps never reach past the
// element's padding (padY / padX), so text always sits on solid fill.

// Small seeded generator so a scribble stays the same across re-renders.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const f = n => n.toFixed(1);

// Distance from point p to segment a-b.
function dist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

// True if every point of the rectangle (sampled every 2px, edges included) is under a stroke.
const steps = (a, b) => { const v = []; for (let t = a; t < b; t += 2) v.push(t); v.push(b); return v; };
function covers(pts, sw, x0, x1, y0, y1) {
  const xs = steps(x0, x1);
  for (const y of steps(y0, y1)) for (const x of xs) {
    let hit = false;
    for (let i = 1; i < pts.length && !hit; i++) hit = dist(x, y, ...pts[i - 1], ...pts[i]) <= sw / 2;
    if (!hit) return false;
  }
  return true;
}

export function scribblePath(w, h, seed, padY = 0, padX = 0) {
  const sw = Math.max(9, Math.min(18, h * 0.2));   // stroke width: thin enough that the turns read as marker tips
  const gy = Math.max(6, Math.min(padY, h * 0.25)); // deepest an edge gap may reach (text sits inside this)
  const gx = Math.max(4, Math.min(padX, w * 0.06));
  const over = Math.min(9, 3 + sw * 0.2);          // furthest a stroke spills past the padding box
  // Spacing is tightened until the area inside the gaps is fully painted (almost always on the first try).
  let pts;
  for (let tight = 1; tight > 0.4; tight *= 0.82) {
    pts = draw(w, h, seed, sw, gy, gx, over, tight);
    if (covers(pts, sw, gx, w - gx, gy, h - gy)) break;
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  return { d, sw: +f(sw), gy, over };
}

function draw(w, h, seed, sw, gy, gx, over, tight) {
  const r = rng(seed);
  const cap = sw / 2;                         // round caps reach this far past a stroke's end
  const run = h * 0.7;                        // how far right each upstroke travels
  const swh = sw * 1.2;                       // the stroke's horizontal width at this slant

  // How far a stroke's paint reaches past the edge (negative = stops short, a gap).
  const reach = () => {
    const k = r();
    if (k < 0.45) return over * (0.4 + r() * 0.6);  // spills over the line
    if (k < 0.75) return over * (r() - 0.5) * 0.6;  // about on it
    return -gy * (0.2 + r() * 0.4);                 // stops short
  };
  const left = cap - over * r() * 0.8;        // x where strokes are cut at the sides
  const right = w - cap + over * r() * 0.8;

  // Upstroke i runs from (c, h - cap + eb) to (c + run, cap - et), cut where it crosses a side.
  const line = c => ({ c, eb: reach(), et: reach() });
  const ends = ({ c, eb, et }) => {
    const yb = h - cap + eb, yt = cap - et;
    let b = [c, yb], t = [c + run, yt];
    if (b[0] < left) b = [left, yb + (yt - yb) * (left - c) / run];
    if (t[0] > right) t = [right, yb + (yt - yb) * (right - c) / run];
    return [b, t];
  };

  // Start and finish with a full-height stroke up each side, so the corners are painted too.
  const pts = [[left, h - cap + reach()], [left, cap - reach()]];
  let cur = line(left - run * 0.85);
  while (cur.c < right) {
    pts.push(...ends(cur));
    const next = line(0);
    // The notch between this stroke and the next opens toward their ends; its depth is how far
    // in the ends sit (cap - reach) plus how far it reaches between the strokes. Keep it within gy.
    const inset = cap - Math.min(cur.eb, cur.et, next.eb, next.et);
    const room = Math.max(0, gy - inset);
    const adv = Math.min(sw * (1.15 + r() * 0.45), swh / (1 - room / h)) * tight;
    next.c = cur.c + Math.max(adv, sw * 0.35);
    cur = next;
  }
  pts.push([right, cap - reach()], [right, h - cap + reach()]);
  return pts;
}

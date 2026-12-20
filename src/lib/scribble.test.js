import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scribblePath } from './scribble.js';

// [width, height, padY, padX]: chip, button, answer choice, category tile, mode card
const SIZES = [[70, 44, 4, 16], [340, 52, 8, 24], [360, 60, 12, 16], [120, 88, 12, 4], [190, 190, 16, 16]];
const points = d => [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);

// Distance from point p to segment a-b.
function dist([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

test('same seed gives the same scribble, another seed a different one', () => {
  assert.equal(scribblePath(200, 52, 7).d, scribblePath(200, 52, 7).d);
  assert.notEqual(scribblePath(200, 52, 7).d, scribblePath(200, 52, 8).d);
});

// Gaps may reach 6px in even where padding is smaller (chips: 4px padding, but their label is centred).
test('the area inside the padding, where text sits, is fully painted', () => {
  for (const [w, h, py, px] of SIZES) for (let seed = 1; seed < 30; seed++) {
    const { d, sw } = scribblePath(w, h, seed, py, px);
    const pts = points(d), iy = Math.max(py, 6), ix = Math.max(px, 4);
    for (let y = iy; y <= h - iy; y += 2) for (let x = ix; x <= w - ix; x += 2) {
      let hit = false;
      for (let i = 1; i < pts.length && !hit; i++) hit = dist([x, y], pts[i - 1], pts[i]) <= sw / 2 + 1; // 1px: the generator checks on a 2px grid
      assert.ok(hit, `${w}x${h} seed ${seed}: unpainted at ${x},${y}`);
    }
  }
});

test('strokes spill over the edge in places, but never by more than `over`', () => {
  for (const [w, h, py, px] of SIZES) {
    let spills = 0;
    for (let seed = 1; seed < 30; seed++) {
      const { d, sw, over } = scribblePath(w, h, seed, py, px);
      for (const [x, y] of points(d)) {
        const out = Math.max(-(x - sw / 2), x + sw / 2 - w, -(y - sw / 2), y + sw / 2 - h);
        assert.ok(out <= over + 1.1, `${w}x${h} seed ${seed}: ${out.toFixed(1)}px past the edge`);
        if (out > 1) spills++;
      }
    }
    assert.ok(spills > 0, `${w}x${h}: never spills`);
  }
});

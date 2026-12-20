import { useEffect, useState } from 'react';

// Stop-motion helpers. Everything moves at 12 fps, i.e. animating "on twos" of 24 fps
// film: each held pose lasts 1000/12 ≈ 83 ms. CSS mirrors this in --f1…--f6.
export const FRAME = 1000 / 12;

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Line boil: three hand-redrawn "poses" of the same line, made by displacing the
// element with a different noise seed each. CSS cycles them (see `@keyframes boil`).
const BOILS = [1, 7, 13];
export function BoilFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        {BOILS.map((seed, i) => (
          <filter key={seed} id={`boil-${i}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

// Count from 0 to `target` in held frames, like flipping number cards.
export function useStepCount(target, frames = 12, delayFrames = 0) {
  const [n, setN] = useState(() => (reduced() ? target : 0));
  useEffect(() => {
    if (reduced() || target <= 0) { setN(target); return; }
    let f = -delayFrames;
    setN(0);
    const id = setInterval(() => {
      f += 1;
      if (f <= 0) return;
      // ease-out over the frames so the last few numbers land slowly
      const t = 1 - (1 - f / frames) ** 2;
      setN(f >= frames ? target : Math.round(target * t));
      if (f >= frames) clearInterval(id);
    }, FRAME);
    return () => clearInterval(id);
  }, [target, frames, delayFrames]);
  return n;
}

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { scribblePath } from '../lib/scribble.js';

// Hand-painted fill. Put <Scribble /> inside a filled element (primary/info button,
// selected chip, tile or mode card, revealed answer). It sizes itself to its parent,
// sits behind the content, and draws in over 6 held frames when it mounts, so
// rendering it only while the element is filled replays the scribble on each pick.
// Its colour comes from the parent's --scrib (see "scribble fill" in app.css).
export default function Scribble() {
  const ref = useRef(null);
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      setBox(b => {
        if (b && Math.abs(b.w - w) < 2 && Math.abs(b.h - h) < 2) return b;
        const cs = getComputedStyle(el);
        return { w, h, padY: parseFloat(cs.paddingTop) || 0, padX: parseFloat(cs.paddingLeft) || 0 };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const p = useMemo(() => box && scribblePath(box.w, box.h, seed, box.padY, box.padX), [box, seed]);

  return (
    <span className="ink" aria-hidden="true" ref={ref}>
      {p && (
        <svg className="s" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none" focusable="false">
          <path pathLength="1" strokeWidth={p.sw} d={p.d} />
        </svg>
      )}
    </span>
  );
}

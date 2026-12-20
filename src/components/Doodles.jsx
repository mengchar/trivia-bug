// Hand-drawn icons. Strokes are deliberately a little wobbly; they inherit currentColor.
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };

const paths = {
  flask: <><path d="M14 4.5h11M16.5 5v9.5L8 31c-1 2.2.4 4.6 3 4.6h18c2.6 0 4-2.4 3-4.6l-8.4-16.6V5"/><path d="M11.5 25c5-2 11 2 17-.6"/><circle cx="18" cy="30" r="1.2"/><circle cx="23.5" cy="28.5" r=".9"/></>,
  globe: <><path d="M20 4.5c8.6-.3 15.6 6.8 15.4 15.6-.2 8.4-7.2 15.2-15.6 15.3C11.2 35.5 4.4 28.4 4.6 19.8 4.8 11.4 11.7 4.7 20 4.5z"/><path d="M5.5 15.5c9.5 1.4 19.6 1.3 29.2-.4M5.4 25c9.4 1.8 19.7 1.6 29.3-.2"/><path d="M19.6 4.8c-6.6 8.4-6.8 21.6.2 30.4M20.4 4.8c6.4 8.6 6.4 21.8-.4 30.4"/></>,
  scroll: <><path d="M10 8.5c0-2.5 2-3.6 4-3.5h17c2.4 0 3.6 2 3.4 4"/><path d="M10 8.5V31c0 2.6 1.8 4 4 4h17"/><path d="M34.4 9c0 2-1.4 3.4-3.4 3.4H14"/><path d="M31 35c-2.6.2-4-1.6-4-3.6 0-2 1.6-3.4 3.8-3.2h3.6V12.4"/><path d="M15 18.5h12M15 23h9.5"/></>,
  palette: <><path d="M20.5 5C11.6 4.8 4.8 11.4 5 20c.2 8 6.8 15 15 15 2.6 0 3.6-1.6 3-3.4-.8-2.2.2-4.3 2.8-4.3H30c3.4 0 5.2-2.4 5-6C34.4 11.8 28.4 5.2 20.5 5z"/><circle cx="13" cy="15" r="2"/><circle cx="20.5" cy="11.5" r="2"/><circle cx="28" cy="15.5" r="2"/><circle cx="12" cy="23.5" r="2"/></>,
  ball: <><path d="M20 4.6c8.6-.2 15.4 6.6 15.4 15.4 0 8.6-6.8 15.4-15.4 15.4S4.6 28.6 4.6 20.2C4.5 11.6 11.4 4.8 20 4.6z"/><path d="M20 13.5l6 4.2-2.2 7h-7.6l-2.3-7z"/><path d="M20 13.5V5.2M26 17.7l8.6-2.4M23.8 24.7l5 7.4M16.2 24.7l-5.2 7.2M14 17.7l-8.8-2.6"/></>,
  all: <><path d="M6 8.5h28M6 20h28M6 31.5h20"/><path d="M30 28.5l3.5 3.5 4.5-6" /></>,
  bolt: <><path d="M23.5 3.5L9 22.5h10l-3 14 15.5-20.5H21.5z"/></>,
  watch: <><path d="M20.3 9.5c7.6-.2 13.6 5.7 13.5 13.3-.1 7.3-6 13.2-13.4 13.2-7.6.1-13.6-6-13.4-13.4.1-7.2 6.1-13 13.3-13.1z"/><path d="M20 16v7.5l5 3.2M16 4.5h8M20 4.8v4.6M31 10.5l2.6-2.6"/></>,
  play: <><path d="M12 7.5c-.3 8.3-.2 16.7.2 25L32 20.6z"/></>,
  chart: <><path d="M6 34.5h29"/><path d="M10 34V22.5h5.5V34M17.5 34V13h5.5v21M25 34V18h5.5v16"/></>,
  trophy: <><path d="M12.5 6h15v9.5c0 4.5-3.4 8-7.5 8s-7.5-3.5-7.5-8z"/><path d="M12.5 9.5H7c0 5 2.6 7.6 6.2 7.8M27.5 9.5H33c0 5-2.6 7.6-6.2 7.8M20 23.5v6M13.5 34.5h13M15.5 29.8h9"/></>,
  check: <><path d="M8 21.5l8.5 8.5L33 9.5"/></>,
  cross: <><path d="M10 10l20.5 20.5"/><path d="M30.5 10L10 30.5"/></>,
  x: <><path d="M12 12l16 16M28 12L12 28"/></>,
  swatch: <><path d="M8 6h10v28H8zM18 12l8-4 7 14-15 12"/><circle cx="13" cy="28" r="1.6"/></>
};

export default function Doodle({ name, size, title, ...rest }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} {...rest}>
      {title && <title>{title}</title>}
      <g {...S}>{paths[name]}</g>
    </svg>
  );
}

// Big sketch for empty states: an erased chalkboard with a doodled question mark.
export function EmptyBoard() {
  return (
    <svg viewBox="0 0 140 110" aria-hidden="true">
      <g {...S} strokeWidth="2.6">
        <path d="M10 12c40-3 80-3 120 1 1 25 1 52-1 78-40 2-79 2-118-1-2-26-2-52-1-78z"/>
        <path d="M54 44c0-10 7-16 16-16s16 6 16 14c0 11-14 12-14 23"/>
        <path d="M72 75l.4 1.6"/>
        <path d="M22 98l-4 9M118 98l4 9"/>
        <path d="M24 62c8-3 14 2 22-1M96 30c6-2 12 1 18-1" strokeDasharray="3 5" opacity=".6"/>
      </g>
    </svg>
  );
}

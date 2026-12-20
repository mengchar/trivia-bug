// Solid drop shadow for the display type (Cabin Sketch). CSS shadows copy the glyph's
// hatching, so these SVG filters first close each letter into a solid silhouette,
// cast it down and right (0.05em × 0.09em, about 60° below horizontal), cut away the
// part under the letter (so the surface shows through the hatching on any background),
// and fill it with --primary. Filters work in px, so there is one per type size;
// app.css picks them (`filter: url(#td-52)`), with smaller ones under 600px.
export const TYPE_SHADOW_SIZES = [26, 28, 32, 34, 38, 52, 82, 120];

const r = n => Math.round(n * 100) / 100;

export function TypeFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        {TYPE_SHADOW_SIZES.map(px => (
          <filter key={px} id={`td-${px}`} x="-4%" y="-10%" width="112%" height="135%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius={r(px * 0.06)} result="grown" />
            <feMorphology in="grown" operator="erode" radius={r(px * 0.06)} result="solid" />
            <feOffset in="solid" dx={r(px * 0.05)} dy={r(px * 0.09)} result="cast" />
            <feComposite in="cast" in2="solid" operator="out" result="clear" />
            <feFlood style={{ floodColor: 'var(--primary)' }} />
            <feComposite in2="clear" operator="in" result="shadow" />
            <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        ))}
      </defs>
    </svg>
  );
}

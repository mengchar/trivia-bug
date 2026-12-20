import Scribble from './Scribble.jsx';

// Single-choice chip group (segmented control with a sketched look).
export default function Chips({ label, id, options, value, onChange }) {
  return (
    <div className="field" role="group" aria-labelledby={`${id}-lbl`}>
      <span className="lbl" id={`${id}-lbl`}>{label}</span>
      <div className="chips">
        {options.map(o => (
          <button
            key={o.value}
            id={`${id}-${o.value}`}
            type="button"
            className="chip"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            {value === o.value && <Scribble />}
            {o.label}{o.count != null && <span className="n">{o.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

import Doodle from '../components/Doodles.jsx';
import Chips from '../components/Chips.jsx';
import { CATEGORIES } from '../data/categories.js';
import { MODES, ANSWER_TYPES, poolFor } from '../lib/game.js';
import Scribble from '../components/Scribble.jsx';

const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function Home({ setup, onChange, onStart }) {
  const set = patch => onChange(patch);
  const cat = CATEGORIES.find(c => c.id === setup.cat);
  const pool = poolFor(setup);
  const countAt = d => pool.filter(q => q.d === d).length;

  return (
    <div className="home">
      <section>
        <div className="hero">
          <div>
            <h1>Pick a game</h1>
            <p className="muted">Quick rounds, chalk and all.</p>
          </div>
        </div>
        <div className="modes">
          {Object.entries(MODES).map(([id, m]) => (
            <button key={id} id={`mode-${id}`} type="button" className="mode" aria-pressed={setup.mode === id} onClick={() => set({ mode: id })}>
              {setup.mode === id && <Scribble />}
              <Doodle name={id === 'lightning' ? 'bolt' : 'watch'} />
              <b>{m.name}</b>
              <span>{m.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="setup">
        <div className="field" role="group" aria-labelledby="cat-lbl">
          <span className="lbl" id="cat-lbl">Category</span>
          <div className="cats">
            <button type="button" id="cat-all" className="cat" aria-pressed={setup.cat === 'all'} onClick={() => set({ cat: 'all', sub: 'all' })}>
              {setup.cat === 'all' && <Scribble />}
              <Doodle name="all" />Everything
            </button>
            {CATEGORIES.map(c => (
              <button key={c.id} id={`cat-${c.id}`} type="button" className="cat" aria-pressed={setup.cat === c.id} onClick={() => set({ cat: c.id, sub: 'all' })}>
                {setup.cat === c.id && <Scribble />}
                <Doodle name={c.icon} />{c.name}
              </button>
            ))}
          </div>
          {cat && (
            <div className="subs">
              <Chips
                id="sub"
                label={`${cat.name}: subcategory`}
                value={setup.sub}
                onChange={sub => set({ sub })}
                options={[{ value: 'all', label: `All ${cat.name.toLowerCase()}` }, ...cat.subs.map(s => ({ value: s.id, label: s.name }))]}
              />
            </div>
          )}
        </div>

        <Chips
          id="diff"
          label="Difficulty"
          value={setup.diff}
          onChange={diff => set({ diff })}
          options={Object.entries(DIFF_LABEL).map(([value, label]) => ({ value, label, count: countAt(value) }))}
        />

        <Chips
          id="type"
          label="Answer with"
          value={setup.type}
          onChange={type => set({ type })}
          options={Object.entries(ANSWER_TYPES).map(([value, label]) => ({ value, label }))}
        />

        <div className="startbar">
          <button id="start" className="btn primary wide" onClick={onStart} disabled={!pool.length}>
            <Scribble />
            Start {MODES[setup.mode].name.toLowerCase()}
          </button>
        </div>
      </section>
    </div>
  );
}

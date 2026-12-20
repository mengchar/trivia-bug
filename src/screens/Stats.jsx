import { useState } from 'react';
import { EmptyBoard } from '../components/Doodles.jsx';
import Dialog from '../components/Dialog.jsx';
import { CATEGORIES } from '../data/categories.js';
import { MODES, DIFFS } from '../lib/game.js';
import { totals } from '../lib/store.js';
import Scribble from '../components/Scribble.jsx';

const when = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export default function Stats({ state, onRename, onReset, onPlay }) {
  const [resetting, setResetting] = useState(false);
  const [name, setName] = useState(state.name);
  const t = totals(state);

  if (!t.games) {
    return (
      <div className="empty">
        <EmptyBoard />
        <h2>No chalk on the board yet</h2>
        <p className="muted">Play a round and your accuracy, streaks and best scores show up here.</p>
        <button className="btn primary" onClick={onPlay}><Scribble />Play a round</button>
      </div>
    );
  }

  const cats = CATEGORIES.map(c => {
    const s = state.cats[c.id] || { right: 0, total: 0 };
    return { ...c, ...s, pct: s.total ? Math.round((s.right / s.total) * 100) : 0 };
  });
  const topPct = Math.max(...cats.map(c => c.pct));

  return (
    <div>
      <h1>Your stats</h1>
      <div className="kpis">
        <div className="kpi sk"><b>{t.games}</b><span>games played</span></div>
        <div className="kpi sk"><b>{t.accuracy}%</b><span>accuracy</span></div>
        <div className="kpi sk"><b>{t.bestStreak}</b><span>best streak</span></div>
        <div className="kpi sk"><b>{t.right}</b><span>right answers</span></div>
      </div>

      <section className="sec">
        <h3>Best scores</h3>
        <div className="bests">
          <span />{DIFFS.map(d => <span key={d} className="h">{d}</span>)}
          {Object.entries(MODES).map(([id, m]) => (
            <Row key={id} label={m.name} values={DIFFS.map(d => state.bests[`${id}:${d}`])} />
          ))}
        </div>
      </section>

      <section className="sec">
        <h3>Accuracy by category</h3>
        <div className="bars">
          {cats.map(c => (
            <div className="bar" key={c.id}>
              <span>{c.name}</span>
              <span className="t"><i className={c.pct === topPct && c.total ? 'top' : ''} style={{ width: `${c.pct}%` }} /></span>
              <span className="v">{c.total ? `${c.pct}%` : '–'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h3>Recent games</h3>
        <ul className="recent">
          {state.games.slice(0, 8).map(g => (
            <li key={g.at}>
              <span>{MODES[g.mode].name} · {g.diff}<br /><span className="muted small">{g.right}/{g.total} right · {when(g.at)}</span></span>
              <b>{g.score}</b>
            </li>
          ))}
        </ul>
      </section>

      <section className="sec">
        <h3>Profile</h3>
        <form className="namebox" onSubmit={e => { e.preventDefault(); onRename(name.trim().slice(0, 16)); }}>
          <label htmlFor="profile-name" className="sr">Leaderboard name</label>
          <input id="profile-name" value={name} onChange={e => setName(e.target.value)} placeholder="Leaderboard name" maxLength={16} />
          <button className="btn sm" type="submit" disabled={name.trim() === state.name}>Save</button>
        </form>
        <button className="btn ghost sm" onClick={() => setResetting(true)}>Reset stats</button>
      </section>

      {resetting && (
        <Dialog title="Erase your stats?" confirmLabel="Erase" onCancel={() => setResetting(false)} onConfirm={() => { setResetting(false); onReset(); }}>
          Games, accuracy and best scores on this device will be wiped. Leaderboard entries stay.
        </Dialog>
      )}
    </div>
  );
}

function Row({ label, values }) {
  return (
    <>
      <span>{label}</span>
      {values.map((v, i) => <b key={i}>{v ?? '–'}</b>)}
    </>
  );
}

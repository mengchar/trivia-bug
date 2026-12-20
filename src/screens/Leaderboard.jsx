import { useEffect, useState } from 'react';
import Chips from '../components/Chips.jsx';
import { MODES, DIFFS } from '../lib/game.js';
import { leaderboard } from '../lib/leaderboard.js';

export default function Leaderboard({ name, initial }) {
  const [mode, setMode] = useState(initial?.mode ?? 'lightning');
  const [diff, setDiff] = useState(initial?.diff ?? 'easy');
  const [rows, setRows] = useState(null);

  useEffect(() => {
    let live = true;
    setRows(null);
    leaderboard.top(mode, diff).then(r => live && setRows(r));
    return () => { live = false; };
  }, [mode, diff]);

  return (
    <div>
      <h1>Leaderboard</h1>
      <div style={{ marginTop: 14 }}>
        <Chips id="lb-mode" label="Mode" value={mode} onChange={setMode}
          options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.name }))} />
        <Chips id="lb-diff" label="Difficulty" value={diff} onChange={setDiff}
          options={DIFFS.map(d => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }))} />
      </div>

      <ol className="board" aria-busy={!rows}>
        {(rows || []).map((r, i) => (
          <li key={`${r.name}-${r.at}-${i}`} className={!r.sample && r.name === name ? 'me' : ''}>
            <span className="rk">{i + 1}</span>
            <span className="nm">{r.name}{r.sample && <small>sample</small>}{!r.sample && r.name === name && <small>you</small>}</span>
            <span className="sc">{r.score}</span>
          </li>
        ))}
      </ol>
      <p className="note">Scores are saved on this device for now. Sample players hold places until online boards are connected.</p>
    </div>
  );
}

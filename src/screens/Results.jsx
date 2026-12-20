import { useEffect, useState } from 'react';
import { MODES } from '../lib/game.js';
import { leaderboard } from '../lib/leaderboard.js';
import { FRAME, useStepCount } from '../components/Motion.jsx';
import Scribble from '../components/Scribble.jsx';

const DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const COUNT_FRAMES = 12;   // score flips up over one second
const COUNT_DELAY = 4;     // after the screen is placed

export default function Results({ result, isBest, name, onSaveName, onAgain, onSetup, onBoard }) {
  const [rank, setRank] = useState(null);
  const [draft, setDraft] = useState(name);
  const shown = useStepCount(result.score, COUNT_FRAMES, COUNT_DELAY);
  const acc = result.total ? Math.round((result.right / result.total) * 100) : 0;

  // Post to the board once we know who's playing.
  useEffect(() => {
    if (!name || result.score <= 0 || result.posted) return;
    result.posted = true;
    leaderboard.submit(result.mode, result.diff, { name, score: result.score, at: Date.now() }).then(r => setRank(r.rank));
  }, [name, result]);

  return (
    <div className="res">
      <p className="muted">{MODES[result.mode].name} · {DIFF[result.diff]}</p>
      <div className={`big${shown === result.score ? ' landed' : ''}`} aria-label={`Score ${result.score}`}>{shown}</div>
      <p>
        {isBest && <span className="badge" style={{ '--badge-delay': `${Math.round((COUNT_FRAMES + COUNT_DELAY) * FRAME)}ms` }}>New personal best</span>}
        {rank && <> <span>#{rank} on the {DIFF[result.diff].toLowerCase()} board</span></>}
      </p>

      <div className="figs">
        <div className="fig sk"><b>{result.right}/{result.total}</b><span>right</span></div>
        <div className="fig sk b"><b>{acc}%</b><span>accuracy</span></div>
        <div className="fig sk"><b>{result.bestStreak}</b><span>best streak</span></div>
      </div>

      {!name && result.score > 0 && (
        <form className="namebox" onSubmit={e => { e.preventDefault(); if (draft.trim()) onSaveName(draft.trim().slice(0, 16)); }}>
          <label htmlFor="nick" className="sr">Name for the leaderboard</label>
          <input id="nick" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Your name for the board" maxLength={16} autoComplete="nickname" />
          <button className="btn info" type="submit" disabled={!draft.trim()}><Scribble />Post</button>
        </form>
      )}

      <div className="actions">
        <button className="btn primary" onClick={onAgain}><Scribble />Play again</button>
        <button className="btn" onClick={onSetup}>Change setup</button>
        <button className="btn" onClick={onBoard}>Leaderboard</button>
      </div>

      <h3 className="mt-6">The round</h3>
      <ol className="review">
        {result.log.map((r, i) => (
          <li key={i}>
            <span className="ic" style={{ color: r.ok ? 'var(--ok)' : 'var(--bad)' }} aria-label={r.ok ? 'right' : 'wrong'}>{r.ok ? '✓' : '✗'}</span>
            <div>
              <p className="q">{r.q}</p>
              <p className="a">
                {r.ok ? r.a : <>{r.timedOut ? 'Out of time' : r.given ? <s>{r.given}</s> : 'Passed'} → {r.a}</>}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

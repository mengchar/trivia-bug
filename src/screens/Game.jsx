import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import Doodle from '../components/Doodles.jsx';
import Dialog from '../components/Dialog.jsx';
import { catName, subName } from '../data/categories.js';
import { MODES, buildDeck, answerTypeFor, choicesFor, pointsFor, streakMult } from '../lib/game.js';
import { isMatch } from '../lib/match.js';
import { FRAME } from '../components/Motion.jsx';
import Scribble from '../components/Scribble.jsx';

const REVEAL_MS = { lightning: { ok: 900, bad: 1700 }, trial: { ok: 450, bad: 1100 } };

// All mutable game state lives in one ref so timers never read stale values;
// `bump` re-renders after each change.
export default function Game({ setup, onFinish, onQuit }) {
  const [, bump] = useReducer(n => n + 1, 0);
  const [quitting, setQuitting] = useState(false);
  const inputRef = useRef(null);
  const g = useRef(null);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const loadQuestion = useCallback(() => {
    const s = g.current;
    if (!s.deck.length) s.deck = buildDeck(setup);  // time trials can outlast the deck
    const q = s.deck.shift();
    const kind = answerTypeFor(setup.type);
    const now = performance.now();
    Object.assign(s, {
      q, kind, choices: choicesFor(q), phase: 'ask', given: null, ok: null, typed: '', gained: 0,
      qEnds: setup.mode === 'lightning'
        ? now + (MODES.lightning.perQuestion + (kind === 'write' ? MODES.lightning.writeBonusTime : 0)) * 1000
        : null,
      qLen: (MODES.lightning.perQuestion + (kind === 'write' ? MODES.lightning.writeBonusTime : 0)) * 1000
    });
    bump();
  }, [setup]);

  const finish = useCallback(() => {
    const s = g.current;
    if (s.done) return;
    s.done = true;
    onFinish({
      mode: setup.mode, diff: setup.diff, type: setup.type, cat: setup.cat, sub: setup.sub,
      score: s.score, right: s.right, total: s.log.length, bestStreak: s.bestStreak, log: s.log
    });
  }, [setup, onFinish]);

  const next = useCallback(() => {
    const s = g.current;
    if (s.done) return;
    if (setup.mode === 'lightning' && s.log.length >= MODES.lightning.count) return finish();
    if (setup.mode === 'trial' && performance.now() >= s.endsAt) return finish();
    loadQuestion();
  }, [setup, finish, loadQuestion]);

  const answer = useCallback(given => {
    const s = g.current;
    if (!s || s.phase !== 'ask' || s.done) return;
    const now = performance.now();
    const ok = given != null && (s.kind === 'choice' ? given === s.q.a : isMatch(given, s.q));
    s.streak = ok ? s.streak + 1 : 0;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    const secondsLeft = s.qEnds ? Math.max(0, (s.qEnds - now) / 1000) : 0;
    s.gained = ok ? pointsFor({ mode: setup.mode, q: s.q, kind: s.kind, secondsLeft, streak: s.streak }) : 0;
    s.score += s.gained;
    if (ok) s.right += 1;
    if (!ok && setup.mode === 'trial') s.endsAt -= MODES.trial.penalty * 1000;
    s.log.push({ id: s.q.id, q: s.q.q, a: s.q.a, given: given ?? '', ok, cat: s.q.cat, kind: s.kind, timedOut: given == null });
    Object.assign(s, { phase: 'reveal', given, ok, frozenLeft: s.qEnds ? Math.max(0, s.qEnds - now) : 0 });
    bump();
    later(next, REVEAL_MS[setup.mode][ok ? 'ok' : 'bad']);
  }, [setup, next]);

  // Start once.
  useEffect(() => {
    const now = performance.now();
    g.current = {
      deck: buildDeck(setup), score: 0, right: 0, streak: 0, bestStreak: 0, log: [], done: false,
      endsAt: setup.mode === 'trial' ? now + MODES.trial.total * 1000 : null
    };
    loadQuestion();
    return () => timers.current.forEach(clearTimeout);
  }, [setup, loadQuestion]);

  // Clock: redrawn at the app's stop-motion frame rate (12 fps), no tweening.
  useEffect(() => {
    const id = setInterval(() => {
      const s = g.current;
      if (!s || s.done) return;
      const now = performance.now();
      if (setup.mode === 'lightning' && s.phase === 'ask' && now >= s.qEnds) answer(null);
      else if (setup.mode === 'trial' && now >= s.endsAt) {
        if (s.phase === 'ask') { s.phase = 'reveal'; finish(); }
      }
      bump();
    }, FRAME);
    return () => clearInterval(id);
  }, [setup, answer, finish]);

  // Keyboard: 1-4 pick a choice on desktop.
  useEffect(() => {
    const onKey = e => {
      const s = g.current;
      if (!s || s.kind !== 'choice' || s.phase !== 'ask' || quitting) return;
      const i = '1234'.indexOf(e.key);
      if (i >= 0 && s.choices[i]) answer(s.choices[i]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, quitting]);

  useEffect(() => {
    if (g.current?.kind === 'write' && g.current.phase === 'ask') inputRef.current?.focus();
  }, [g.current?.q]);

  const s = g.current;
  if (!s?.q) return null;

  const now = performance.now();
  const left = setup.mode === 'lightning'
    ? (s.phase === 'ask' ? Math.max(0, s.qEnds - now) : s.frozenLeft)
    : Math.max(0, s.endsAt - now);
  const frac = setup.mode === 'lightning' ? left / s.qLen : left / (MODES.trial.total * 1000);
  const secs = Math.ceil(left / 1000);
  const low = setup.mode === 'lightning' ? secs <= 3 : secs <= 10;
  const qNum = s.log.length + (s.phase === 'ask' ? 1 : 0);

  return (
    <div className="game">
      <div className="gbar">
        <button className="btn ghost sm" onClick={() => setQuitting(true)} aria-label="Quit game">
          <Doodle name="x" size={22} /> Quit
        </button>
        <div className="meta">
          {setup.mode === 'lightning' ? `${Math.max(qNum, 1)} of ${MODES.lightning.count}` : `${s.right} right`}
          {s.streak >= 2 && <> · streak ×{streakMult(s.streak).toFixed(2).replace(/\.?0+$/, '')}</>}
        </div>
        <div className="score" aria-label={`Score ${s.score}`}>{s.score}</div>
      </div>

      <div className={`clock${low && s.phase === 'ask' ? ' low' : ''}`} role="timer" aria-label={`${secs} seconds left`}>
        <span className="num">{secs}</span>
        <div className="track"><div className="fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, frac))})` }} /></div>
      </div>

      <div className="tags">
        <span>{catName(s.q.cat)}{subName(s.q.sub) && ` · ${subName(s.q.sub)}`}</span>
        <span className="d">{s.q.d}</span>
        {s.kind === 'write' && <span>write-in</span>}
      </div>

      <div className="qcard" key={s.q.id}>
        <p className="qtext" id="qtext">{s.q.q}</p>
        {s.phase === 'reveal' && (
          <svg className={`mark ${s.ok ? 'ok' : 'bad'}`} viewBox="0 0 40 40" aria-hidden="true">
            {s.ok ? <path d="M8 21.5l8.5 8.5L33 9.5" /> : <><path d="M10 10l20.5 20.5" /><path d="M30.5 10L10 30.5" /></>}
          </svg>
        )}
      </div>

      {s.kind === 'choice' ? (
        <div className="choices" role="group" aria-labelledby="qtext">
          {s.choices.map((c, i) => {
            let cls = 'choice';
            if (s.phase === 'reveal') {
              if (c === s.q.a) cls += ' right';
              else if (c === s.given) cls += ' wrong';
              else cls += ' dim';
            }
            return (
              <button key={`${s.q.id}-${c}`} className={cls} disabled={s.phase !== 'ask'} onClick={() => answer(c)}>
                {/right|wrong/.test(cls) && <Scribble />}
                <span className="k" aria-hidden="true">{i + 1}</span>{c}
              </button>
            );
          })}
        </div>
      ) : (
        <form className="write" onSubmit={e => { e.preventDefault(); if (s.typed.trim()) answer(s.typed); }}>
          <label htmlFor="answer" className="muted small">Type your answer</label>
          <input
            id="answer"
            ref={inputRef}
            className={s.phase === 'reveal' ? (s.ok ? 'right' : 'wrong') : ''}
            value={s.typed}
            onChange={e => { s.typed = e.target.value; bump(); }}
            readOnly={s.phase !== 'ask'}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck="false" enterKeyHint="go"
            placeholder="Chalk it in…"
          />
          <div className="row">
            <button className="btn info" type="submit" disabled={s.phase !== 'ask' || !s.typed.trim()}><Scribble />Submit</button>
            <button className="btn" type="button" disabled={s.phase !== 'ask'} onClick={() => answer('')}>Pass</button>
          </div>
        </form>
      )}

      <div className="fb" aria-live="polite">
        {s.phase === 'reveal' && (s.ok
          ? <><b className="ok">Right!</b><span className="pts">+{s.gained}</span></>
          : <><b className="bad">{s.given == null ? "Time's up" : s.given === '' ? 'Passed' : 'Not quite'}</b><span>Answer: <strong>{s.q.a}</strong></span>
              {setup.mode === 'trial' && <span className="bad">−{MODES.trial.penalty}s</span>}</>)}
      </div>

      {quitting && (
        <Dialog
          title="Leave this game?"
          confirmLabel="Quit"
          cancelLabel="Keep playing"
          onCancel={() => setQuitting(false)}
          onConfirm={() => { timers.current.forEach(clearTimeout); g.current.done = true; onQuit(); }}
        >
          Your score so far won't be saved.
        </Dialog>
      )}
    </div>
  );
}

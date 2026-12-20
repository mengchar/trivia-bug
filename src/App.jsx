import { useCallback, useEffect, useState } from 'react';
import Doodle from './components/Doodles.jsx';
import { BoilFilters } from './components/Motion.jsx';
import { TypeFilters } from './components/TypeFilters.jsx';
import Home from './screens/Home.jsx';
import Game from './screens/Game.jsx';
import Results from './screens/Results.jsx';
import Stats from './screens/Stats.jsx';
import Leaderboard from './screens/Leaderboard.jsx';
import Palette from './screens/Palette.jsx';
import { load, save, recordGame } from './lib/store.js';

// Hash routes keep deep links working on any static host without rewrite rules.
const TABS = [
  { id: 'play', label: 'Play', icon: 'play' },
  { id: 'stats', label: 'Stats', icon: 'chart' },
  { id: 'board', label: 'Leaders', icon: 'trophy' }
];
const ROUTES = ['play', 'stats', 'board', 'palette'];
const routeFromHash = () => {
  const h = location.hash.slice(1);
  return ROUTES.includes(h) ? h : 'play';
};

export default function App() {
  const [state, setState] = useState(load);
  const [route, setRoute] = useState(routeFromHash);
  const [run, setRun] = useState(null);         // { setup, key } while playing
  const [result, setResult] = useState(null);   // { result, isBest } after a game

  useEffect(() => save(state), [state]);
  useEffect(() => {
    const on = () => { setRoute(routeFromHash()); setResult(null); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { document.body.classList.toggle('playing', !!run); }, [run]);
  useEffect(() => { window.scrollTo(0, 0); }, [route, run, result]);

  const go = r => { location.hash = r; setRoute(r); setResult(null); };
  const start = () => { setResult(null); setRun({ setup: { ...state.setup }, key: Date.now() }); };

  const finish = useCallback(game => {
    setState(s => {
      const { next, isBest } = recordGame(s, game);
      setResult({ result: game, isBest });
      return next;
    });
    setRun(null);
  }, []);
  const quit = useCallback(() => setRun(null), []);

  let screen;
  if (run) screen = <Game key={run.key} setup={run.setup} onFinish={finish} onQuit={quit} />;
  else if (result) screen = (
    <Results
      {...result}
      name={state.name}
      onSaveName={name => setState(s => ({ ...s, name }))}
      onAgain={start}
      onSetup={() => go('play')}
      onBoard={() => { setResult(null); go('board'); }}
    />
  );
  else if (route === 'stats') screen = (
    <Stats
      state={state}
      onRename={name => setState(s => ({ ...s, name }))}
      onReset={() => setState(s => ({ ...s, games: [], cats: {}, bests: {} }))}
      onPlay={() => go('play')}
    />
  );
  else if (route === 'board') screen = <Leaderboard name={state.name} initial={state.setup} />;
  else if (route === 'palette') screen = <Palette />;
  else screen = <Home setup={state.setup} onChange={patch => setState(s => ({ ...s, setup: { ...s.setup, ...patch } }))} onStart={start} />;

  const activeTab = result ? null : route;
  // Re-keying the scene replays its stop-motion entrance on every screen change.
  const scene = run ? `game-${run.key}` : result ? 'results' : route;

  return (
    <>
      <header className="top">
        <a className="logo" href="#play" onClick={() => setResult(null)}>
          <svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M14 15c0-4.6 2.8-7.4 6.4-7.4s6.4 2.4 6.4 6c0 4.8-6 5.4-6 10"/><path d="M20.8 30.5l.2.6"/><path d="M11 9c-1.4-1.8-3-2.4-4.6-2M29.8 9c1.4-1.8 3-2.4 4.6-2" stroke="var(--primary)"/></g></svg>
          <span className="name">Trivia Bug</span>
        </a>
        {!run && (
          <nav className="tabs" aria-label="Main">
            {TABS.map(t => (
              <a key={t.id} href={`#${t.id}`} aria-current={activeTab === t.id ? 'page' : undefined} onClick={() => setResult(null)}>
                <Doodle name={t.icon} />{t.label}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main><div className="scene" key={scene}>{screen}</div></main>
      <BoilFilters />
      <TypeFilters />
      {!run && !result && route === 'play' && (
        <footer className="foot"><a href="#palette">Design system</a></footer>
      )}
    </>
  );
}

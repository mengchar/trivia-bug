import { useState } from 'react';
import Scribble from '../components/Scribble.jsx';

// Living reference for the color system and component states. Reached from the footer link (#palette).
const BASE = [
  ['Grapefruit', '#FF7477', 'Primary actions, selected mode, wrong-answer fill'],
  ['Light Coral', '#E69597', 'Selected category, secondary bars'],
  ['Ivory', '#FFFCE8', 'Chalk on dark, paper in light theme'],
  ['Graphite', '#3E363F', 'Chalkboard in dark, pencil in light theme'],
  ['Blue Bell', '#058ED9', 'Selected chips, timer, submit, focus']
];
const EXTENDED = [
  ['Grapefruit hi', '#FF8E90', 'Hover on primary; wrong text on board'],
  ['Grapefruit lo', '#E85F63', 'Pressed primary'],
  ['Coral lo', '#C97B7D', 'Pressed coral'],
  ['Blue Bell hi', '#3AA9E6', 'Links and focus on board'],
  ['Blue Bell lo', '#0472AE', 'Fill behind white text (chips, picked answer, info button); links and focus on paper'],
  ['Blue Bell deep', '#04679E', 'Hover and pressed fill behind white text'],
  ['Graphite hi', '#4B424C', 'Raised card on board'],
  ['Graphite lo', '#2E282F', 'Sunken: nav, inputs on board'],
  ['Ivory dim', '#EDE7CC', 'Raised card on paper'],
  ['Ivory lo', '#D9D3BA', 'Sunken on paper'],
  ['Mint', '#7ED6A5', 'Correct (fill, text on board)'],
  ['Mint lo', '#23845A', 'Correct text on paper'],
  ['Sun', '#FFD166', 'Time running low; best-score badge'],
  ['Sun lo', '#946400', 'Time-low text on paper'],
  ['Wrong lo', '#C8363B', 'Wrong text on paper']
];

const TYPE = [
  ['--fs-hero', 'display', 'Final score'],
  ['--fs-8', 'display', 'h1, KPI numbers'],
  ['--fs-7', 'display', 'h2, leaderboard #1'],
  ['--fs-q', 'hand', 'Question text, mode titles'],
  ['--fs-6', 'display', 'Score, figures, timer'],
  ['--fs-5', 'display', 'h3, primary button, inputs'],
  ['--fs-4', 'hand', 'Buttons, answers, names'],
  ['--fs-3', 'hand', 'Body text (base)'],
  ['--fs-2', 'hand', 'Meta, tags, nav labels'],
  ['--fs-1', 'hand', 'Notes, fine print']
];
const SPACE = [['--sp-1', 4], ['--sp-2', 8], ['--sp-3', 12], ['--sp-4', 16], ['--sp-5', 24], ['--sp-6', 32], ['--sp-7', 48]];

function Swatches({ list }) {
  return (
    <div className="sw">
      {list.map(([name, hex, use]) => (
        <div className="swc" key={hex}>
          <i style={{ background: hex }} />
          <div><b>{name}</b>{hex}<br /><span className="muted">{use}</span></div>
        </div>
      ))}
    </div>
  );
}

const MOTION = [
  ['Frame', '--f1 · 83 ms', 'One held pose at 12 fps ("on twos")'],
  ['Hover / press', '--f2 · 2 poses', 'Lift and shadow jump, no easing'],
  ['Place', '--f4 · 4 poses', 'Screens, question cards, answers (1 frame apart)'],
  ['Pick', '--f3 · 3 poses', 'Mode, category, chip: tilt, kick back, settle'],
  ['Pop / shake', '--f4 / --f6', 'Right answer squashes and pops; wrong one is shaken'],
  ['Boil', '--f3 loop · 3 drawings', 'Lines redraw while hovered, or briefly after a change'],
  ['Count', '12 frames', 'Final score flips up, then the best badge slaps down']
];

export default function Palette() {
  const [take, setTake] = useState(0);
  return (
    <div>
      <h1>Design system</h1>
      <p className="muted mt-2">Full guide in DESIGN.md. Dark theme is chalk on a board; light theme is pencil on paper. Same tokens, swapped by <code>light-dark()</code>.</p>

      <h3 className="mt-5">Base</h3>
      <Swatches list={BASE} />
      <h3>Extended for states</h3>
      <Swatches list={EXTENDED} />

      <h3>Type scale</h3>
      <div className="scale">
        {TYPE.map(([v, fam, use]) => (
          <div key={v}><code>{v}</code><span style={{ fontSize: `var(${v})`, fontFamily: `var(--${fam})`, lineHeight: 1.1 }}>{use}</span></div>
        ))}
      </div>

      <h3>Spacing (4px grid)</h3>
      <div className="scale">
        {SPACE.map(([v, px]) => (
          <div key={v}><code>{v} · {px}</code><i className="bx" style={{ width: `var(${v})`, height: `var(${v})` }} /></div>
        ))}
      </div>

      <h3>Buttons</h3>
      <div className="demo">
        <button className="btn primary"><Scribble />Primary</button>
        <button className="btn info"><Scribble />Info</button>
        <button className="btn">Default</button>
        <button className="btn ghost">Ghost</button>
        <button className="btn" disabled>Disabled</button>
      </div>

      <h3>Answer states</h3>
      <div className="demo">
        <button className="choice"><span className="k">1</span>Idle</button>
        <button className="choice picked"><Scribble /><span className="k">2</span>Picked</button>
        <button className="choice right"><Scribble /><span className="k">3</span>Right</button>
        <button className="choice wrong"><Scribble /><span className="k">4</span>Wrong</button>
        <button className="choice dim"><span className="k">5</span>Faded</button>
      </div>

      <h3>Chips and timer</h3>
      <div className="demo">
        <button className="chip" aria-pressed="false">Off</button>
        <button className="chip" aria-pressed="true"><Scribble />On</button>
        <div className="clock"><span className="num">7</span><div className="track"><div className="fill" style={{ transform: 'scaleX(.7)' }} /></div></div>
        <div className="clock low"><span className="num">2</span><div className="track"><div className="fill" style={{ transform: 'scaleX(.2)' }} /></div></div>
      </div>

      <h3>Motion</h3>
      <p className="muted mt-2">Stop motion at 12 fps: every move snaps between held poses. Turned off entirely by the reduced-motion setting.</p>
      <div className="sw">
        {MOTION.map(([name, token, use]) => (
          <div className="swc" key={name}><div><b>{name}</b>{token}<br /><span className="muted">{use}</span></div></div>
        ))}
      </div>
      <div className="demo choices" key={take} style={{ display: 'flex' }}>
        <button className="choice right"><Scribble /><span className="k">✓</span>Pop</button>
        <button className="choice wrong"><Scribble /><span className="k">✗</span>Shake</button>
        <span className="badge">Slap</span>
      </div>
      <button className="btn sm" onClick={() => setTake(t => t + 1)}>Replay</button>
    </div>
  );
}

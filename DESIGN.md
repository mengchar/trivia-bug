# Trivia Bug — design system

Browsable version with live previews: https://claude.ai/artifact/N3ZAo23TfAogpmGsEQbEaq · In-app reference: `#palette` (footer link "Design system"). **Source of truth: the tokens at the top of `src/styles/app.css`.** Change a token there first, then this file, then the artifact.

The look is **chalk on a graphite board** (dark theme) and **pencil on ivory paper** (light theme): the same tokens, swapped by `light-dark()`. Everything is sketched by hand rather than drawn by machine: wobbly corners, slight tilts, dashed lines for "not chosen", and a faint chalk-dust grain over the page.

## Principles

1. **Friendly and authentic.** It should feel like a game a teacher drew on the board, not a slot machine. No gradients, glows or glossy chrome.
2. **Sketched, not sloppy.** Imperfection comes from the system (`r1`/`r2` corners, `--tilt-rest`, hand fonts), never from random values. Alignment, spacing and contrast stay strict.
3. **Legible under pressure.** Players read against a clock: big type (`--fs-q` questions, `--fs-4` answers), big targets (`--tap-lg`), and feedback that never relies on colour alone (✓/✗ marks, strike-through, words).
4. **One loud thing per screen.** Grapefruit (`primary`) marks the single main action or result. Everything else is ink on board.

## Voice and content

- Short, plain, second person, sentence case: "Pick a game", "Type your answer", "Play a round and your accuracy, streaks and best scores show up here."
- Playful in small doses: the tagline "Quick rounds, chalk and all." sets the ceiling. No exclamation marks except the single feedback word **Right!**
- Feedback words are fixed: **Right!**, **Not quite**, **Time's up**, **Passed**. Always show the correct answer after a miss.
- Buttons are verbs: Start lightning round, Submit, Pass, Play again, Post.
- Numbers are display type (Cabin Sketch) with tabular figures; units are spelled short ("10 seconds each", "−5s").
- No emoji in the interface; doodle icons do that job.

## Color

Five base colours (given) plus shades for interaction and four feedback hues. Components use **semantic tokens only**; base and shade tokens appear in component CSS only for fills that are the same in both themes (primary, bluebell, mint, sun, coral fills with graphite text).

| Role | Token | Board (dark) | Paper (light) |
| --- | --- | --- | --- |
| Page | `bg` | graphite #3E363F | ivory #FFFCE8 |
| Card | `raised` | graphite-hi #4B424C | ivory-dim #EDE7CC |
| Well (nav, inputs, tracks) | `sunken` | graphite-lo #2E282F | ivory-lo #D9D3BA |
| Text, outlines | `ink`, `line` | ivory | graphite |
| Secondary text | `ink-2` | #CFC9B2 | #6A5F6B |
| Main action | `primary` / `on-primary` | grapefruit #FF7477 / graphite | same |
| Selection behind white text (chips, picked answer, info button) | `info-fill` bluebell-lo #0472AE, hover/pressed `info-fill-hi` bluebell-deep #04679E / `on-info` white | | same |
| Timer bar, own-row border | bluebell #058ED9 (no text on it) | | same |
| Links, focus | `info`, `focus` | bluebell-hi #3AA9E6 | bluebell-lo #0472AE |
| Correct | `ok` (fill: mint) | mint #7ED6A5 | mint-lo #23845A |
| Wrong | `bad` (fill: grapefruit) | grapefruit-hi #FF8E90 | wrong-lo #C8363B |
| Time low | `warn` (fill: sun) | sun #FFD166 | sun-lo #946400 |

Rules:
- Text on any bright fill (grapefruit, coral, mint, sun) is **graphite** in both themes; text on a blue fill is white, and that fill is always `info-fill` (5.2:1) or `info-fill-hi` (6.1:1), never base bluebell (3.6:1).
- Hover = the `-hi` shade, pressed = the `-lo` shade.
- Selection has two strengths: **mode** = grapefruit (the big decision), **category** = coral, **chips / picked answer** = `info-fill`.
- Never use a raw hex in a component; add a token if a new colour is truly needed.

## Typography

Two Google Fonts, loaded in `index.html`: **Cabin Sketch** 700 (`--display`) for headings, numbers and the primary button; **Patrick Hand** 400 (`--hand`) for everything else. Both fall back to Comic Sans MS, then cursive.

| Token | Size | Family | Use |
| --- | --- | --- | --- |
| `--fs-hero` | clamp(72px, 22vw, 120px) | display | Final score (ink, grapefruit shadow) |
| `--fs-8` | clamp(34px, 8vw, 52px) | display | h1, KPI numbers |
| `--fs-7` | clamp(28px, 6vw, 38px) | display | h2, leaderboard #1 |
| `--fs-q` | clamp(26px, 6.4vw, 32px) | hand / display | Question text; mode titles (display) |
| `--fs-6` | 32px | display | Score, timer, figures, logo |
| `--fs-5` | 26px | display / hand | h3, primary button, ranks, inputs |
| `--fs-4` | 22px | hand | Buttons, answers, names |
| `--fs-3` | 19px | hand | Body (base), chips, labels |
| `--fs-2` | 17px | hand | Meta, tags, nav, blurbs |
| `--fs-1` | 15px | hand | Notes, counts, tags on names |

Line heights: `--lh-tight` 1.05 (headings), `--lh-snug` 1.2 (questions), `--lh-body` 1.45. Nothing in the UI is smaller than `--fs-1`.

### Display shadow

Every Cabin Sketch heading and number casts a **solid grapefruit (`primary`) drop shadow**, offset 0.05em right and 0.09em down (about 60° below horizontal), with no blur. That covers h1–h3, the logo name, the score, timer, figures, KPI numbers, best scores, ranks and leaderboard scores, and mode card titles.

- It is an SVG filter (`src/components/TypeFilters.jsx`, ids `#td-26` … `#td-120`). Each letter is first closed into a solid silhouette so the shadow is solid rather than a copy of the hatching. The shadow is cut away under the letter, so the surface shows through the hatch gaps on any background.
- Filters are in px, so each role uses the filter for its size; fluid roles (h1, h2, KPI, final score, mode titles) switch to the larger filter at 600px. A new display size needs a new entry in `TYPE_SHADOW_SIZES` and a rule under "display shadow" in app.css.
- The final score and the #1 rank are **ink letters on the grapefruit shadow**, not grapefruit letters.
- No shadow on grapefruit fills (primary button, selected mode card), where it would vanish. Patrick Hand text never gets one.

## Spacing

A 4px grid: `--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 24 · `--sp-6` 32 · `--sp-7` 48.

- `--sp-3` is the default gap between siblings (answers, buttons, list rows).
- `--sp-4` is the page gutter and card side padding; `--sp-5` the vertical card padding and space between form fields.
- `--sp-6` separates sections. `--sp-7` is for layout gaps only.
- Allowed raw values: 0, 1–2px nudges (hover lift, badge padding), percentages, and fixed component sizes (icon boxes, track heights).
- Utilities for one-off spacing in JSX: `.mt-2`, `.mt-4`, `.mt-5`, `.mt-6`. Don't use inline pixel margins.

## Shape and the sketch

- **Outline:** `--stroke` 2.5px solid `line` on anything pressable or holding content; `--stroke-thin` 2px for dividers, tracks and dashed states.
- **Corners:** `--r1` and `--r2` are two mirrored, lopsided elliptical radii that read as hand-drawn boxes. Alternate them on neighbours (answers, mode cards, KPI tiles) so no two adjacent shapes match. `--r-blob` draws a wobbly circle.
- **Dashed = not chosen / not available.** Unselected chips and tiles, disabled buttons, list dividers.
- **Tilt:** answer rows rest at ±`--tilt-rest` (.35°; each row stores its own angle in `--tilt` so the stop-motion keyframes keep it); hover straightens them. Badges sit at −3°.
- **Lift, not blur:** shadows are flat offset copies of the outline (`--lift-1` 3×4, `--lift-2` 4×5, `--lift-3` 6×7), never soft drop shadows.
- **Scribble fill:** filled states have no flat colour. The primary and info buttons, selected chips, category tiles and mode cards, and right/wrong answers are filled with one quick marker scribble: thick round-capped strokes going back and forth on a diagonal (about 35° off vertical). The strokes overlap, so it's solid inside and text contrast is unchanged. It isn't clipped to the element: about half the stroke tips spill over the border (by up to 9px, less than the spacing between elements), some stop on it and some stop short, and gaps never reach past the element's padding. The scribble paints over the element's own border where it crosses it. Put `<Scribble />` (`src/components/Scribble.jsx`, path from `src/lib/scribble.js`) inside the element and set its colour with `--scrib`; render it only while the element is filled, so every pick draws a fresh scribble. Hover and pressed change `--scrib`, not a background.
- **Grain:** a static SVG noise layer over the page (`body::before`): 9% white on the board, 5% inverted on paper.

## Iconography

Hand-drawn doodles in `src/components/Doodles.jsx` (see the Icons asset group): 40×40 viewBox, 2.4px round stroke, no fill, drawn in `currentColor`. Lines are deliberately a little wobbly and rarely closed perfectly. Sizes in use: 26px (nav), 36px (category), 52px (mode card), 72px (✓/✗ mark, 7px stroke). New icons follow the same grid and stroke; don't mix in a stock icon set.

## Motion

**Stop motion at 12 fps** (animating "on twos"): nothing glides; every move snaps between held poses, like cut-outs shot frame by frame on the board.

- **Frames, not seconds:** durations are whole frames: `--f1` 83ms, `--f2` 167ms, `--f3` 250ms, `--f4` 333ms, `--f6` 500ms. Keyframes are held with `--snap` (`steps(1,end)`); two-pose transitions use `--snap2`.
- **Boil:** while you touch something (buttons, chips, tiles, mode cards, nav icons) or just after it changes, its lines redraw between three hand-drawn poses (SVG displacement filters `#boil-0..2` from `src/components/Motion.jsx`).
- **Named moves:** `place` (a screen, question card or answer row drops in, overshoots, settles; answers follow one frame apart), `pick` (a selection tilts and kicks back), `pop` (right answer squashes and stretches), `shake` (wrong answer), `hop` (feedback word and points), `slap` (new-best badge), `thump` (final score lands as it counts up), `wob` (low-time number), plus the ✓/✗ drawn in 4 steps, and `scribble` (a fill draws in left to right over 6 frames, `--f6`, then holds).
- The timer fill has no tween; the game clock redraws it each frame.
- In JS, time things in `FRAME` units (`1000 / 12`) from `Motion.jsx`.
- Everything is turned off under `prefers-reduced-motion: reduce`.

## Layout

Mobile first. Content sits in `--page-max` 1100px; the game and results sit in a `--read-max` 640px column. Below 900px the tab bar is fixed to the bottom (`--nav-h` 68px reserved, safe-area aware) and hides during play; at 900px+ it moves into the header and Home becomes two columns. Tap targets: `--tap-sm` 44px minimum, `--tap` 52px for buttons, `--tap-lg` 60px for answers.

## Accessibility

- Focus: 3px dashed `focus` ring, 3px offset, on every focusable element.
- Feedback never depends on colour alone (✓/✗, strike-through, words, `aria-live` feedback line).
- Answers have keyboard shortcuts 1–4; the write-in field autofocuses; dialogs focus Cancel first and close on Escape.
- Measured text contrast: `ink` on `bg` 11.3:1 in both themes; `ink-2` on `bg` 7.0 (dark) / 5.9 (light); graphite on mint 6.7, on sun 8.1, on coral 5.1.

### Known issues (contrast)

- **Blue selection fills on the board are 2.2:1 against graphite.** The darker fill that gives white text 5.2:1 sits close to the dark background. Selected chips and the picked answer still read as selected through the white label and solid border versus the dashed unselected state.
- **Graphite on grapefruit is 4.4:1**: fine for the 26px primary button, marginal for the 17px blurb on a selected mode card and the 22px wrong-answer row.
- **`ink-2` on `sunken` in light is 4.0:1**: the inactive nav labels.
- **`info` on `bg` in dark is 4.4:1**: links at `--fs-2`.

## Components

Static renditions of the app's real markup and CSS (the React components themselves are not bundled):

- **Button** (Actions)
- **Chip** (Inputs)
- **ModeCard** (Inputs)
- **CategoryTile** (Inputs)
- **Timer** (Game)
- **QuestionCard** (Game)
- **AnswerChoice** (Game)
- **WriteIn** (Game)
- **ScoreSummary** (Results)
- **StatTiles** (Stats)
- **LeaderboardRow** (Stats)
- **Dialog** (Overlays)
- **TabBar** (Navigation)
- **EmptyState** (Feedback)

## Not synced

- Fonts are Google-hosted and referenced by family only; no font files are stored here.
- Previews render the app's CSS verbatim (`components/bundle.css` = `src/styles/app.css`), not the React components; there is no `window` bundle.
- Fluid sizes (`clamp()`) appear in the type table at their maximum.
- Motion tokens (`--f1`…`--f6`, `--snap`, `--snap2`) and the boil filters live in app.css and `Motion.jsx` only.

## Changing the system

1. Edit the token or component in `src/styles/app.css` (tokens at the top, sections by screen).
2. If it is a new or changed token, update `#palette` (`src/screens/Palette.jsx`) and `DESIGN.md`.
3. Re-sync the design system artifact from the repo.

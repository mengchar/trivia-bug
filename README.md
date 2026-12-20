# Trivia Bug

Mobile-first trivia in a hand-drawn chalkboard style. React + Vite, installable as a PWA, deployed as static files to its own subdomain.

## What's in it

- **Modes:** Lightning round (10 questions, 10 s each, +5 s for write-in) and Time trial (60 s, misses cost 5 s).
- **Difficulty:** easy, medium, hard. Hard scores ×2, medium ×1.5, write-in ×1.25, streaks up to ×2.
- **Answer types:** multiple choice, write-in, or mixed. Write-in forgives case, accents, articles, number words and small typos. Numbers must be exact.
- **Categories:** 5 main categories with 3 subcategories each, 90 curated questions (`src/data/questions.json`).
- **Stats:** games, accuracy, best streak, best score per mode and difficulty, accuracy by category, recent games.
- **Leaderboards:** per mode and difficulty, nickname only.
- **Design system:** the given palette extended with states, a 4px spacing grid and a named type scale. Guide in [DESIGN.md](DESIGN.md), shown live at `#palette`.

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # write-in matching tests
npm run build    # static site in dist/
```

The scripts call Vite through `node` because npm's Windows launcher breaks on the `&` in this folder's path.

## Deploy to a subdomain

`dist/` is plain static files. Point the subdomain (e.g. `trivia.yourdomain.com`) at any static host: Netlify, Vercel, Cloudflare Pages or GitHub Pages. Routes use the URL hash, so no rewrite rules are needed. `base` in `vite.config.js` is `/` because the app sits at the subdomain root.

## Adding questions

Add objects to `src/data/questions.json`:

```json
{"id":"sp7","sub":"space","d":"medium","q":"Question?","a":"Answer","wrong":["Wrong 1","Wrong 2","Wrong 3"],"alts":["other accepted spelling"]}
```

`sub` must be a subcategory id from `src/data/categories.js`. Phrase questions so they work both as multiple choice and as write-in, so avoid "Which of these…".

## Going online with leaderboards

Scores live in the browser for now (`src/lib/leaderboard.js`). The UI only calls `leaderboard.top(mode, diff)` and `leaderboard.submit(mode, diff, entry)`. To make boards global, write an adapter with those two async methods against a backend such as Supabase or a small API, then export it as `leaderboard`. Validate scores on the server before trusting them.

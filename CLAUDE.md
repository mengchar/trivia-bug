# Trivia Bug: notes for Claude

- Notion project page: https://app.notion.com/p/43c821df10c7813393b0c097e89d1d57 (Decision log, Session notes, Case study draft).
- **At the end of every session**, add a concise row to the page's Session notes (Did / Decided / Next / Stuck on), add any decisions to the Decision log, and update the project's "Last session" date.
- Ask the user key questions with a recommendation before building something new, and explain design and technical decisions.
- npm's Windows launcher breaks on the `&` in this folder's path; the package scripts call `node node_modules/vite/bin/vite.js` directly. Run `npx`-style tools the same way.
- Design: chalk on graphite (dark) / pencil on ivory (light). Tokens live at the top of `src/styles/app.css`; the live reference is `#palette`.

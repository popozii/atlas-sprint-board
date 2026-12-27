# Atlas · Sprint planning board

[Open the interactive demo](https://atlasbeverly.vercel.app/) · React · TypeScript · Vite

A browser-local sprint planner built with React, TypeScript, Vite and dnd-kit. This portfolio edition reinterprets a team project with AI-assisted design and implementation. All sample projects, people, avatars and activity are fictional.

## Run locally

Use Node 22 or newer and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for the model tests and `npm run build` for strict type checking and the production bundle. Serve the resulting `dist` directory with `npm run preview` or deploy its contents at the root of a static host. The application uses hash navigation and needs no server rewrites or environment variables.

## Design decisions

The project cover gives each workspace a visual identity. Cards reserve the same positions for priority, title, owner and deadline across columns. Only tasks that involve visual work start with an image. Compact mode in Settings removes these images for a denser planning session. Long descriptions, comments and activity live in a side panel so editing preserves the board's scroll position.

The hardest interaction is dropping an item when the board is filtered or sorted. The destination is another task ID and a side of that task, so hidden cards keep their relative order. A deliberate drop switches the board back to manual ordering. The previous data snapshot remains available for a single undo while the confirmation is visible.

## Try a workflow

From the initial sprint, move ATL-142 to Done and open Analytics. Completed points change from 15 of 57 to 23 of 57. Moving the same task between two unfinished columns leaves completion unchanged. Filters apply across all four sprint views. To restore the sample, choose Settings → Reset demo.

- Press / or Cmd/Ctrl + K for search, N to create a task and 1–4 to switch sprint views.
- Tab to a card and press M for its move menu or Enter to edit. Touch users can open the card menu or hold a card to drag.
- Press ? to view shortcuts or Escape to close a dialog.

## Structure and limits

- `src/model.ts` defines records, date helpers, seed data, ordering and story point calculations.
- `src/main.tsx` coordinates navigation, workspace state, persistence and undo.
- `src/Board.tsx` renders all four task views. `src/Editors.tsx` contains the native dialogs.
- `tests/model.test.ts` covers ordering, immutability, invalid drops, delivery and dates.
- The browser stores a single workspace under `tmp.atlas.v3`. Data is local to that browser and origin. There is no account service, collaborative sync, real email or production backend. Reloading another tab can reveal a different saved state. Avoid entering sensitive information.
- Imagery was generated for this demo. Inter is bundled locally. See `public/licenses.txt` for third-party notices.

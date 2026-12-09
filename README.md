# Plates

A static reference library of looping motion-graphics **background plates** for talking-head video. It is built for two readers: a motion-graphics creative director browsing how a style sits behind a person, and an AI editor (Claude Code and others) that needs a stable style name, a palette, and build notes.

There are no video files. Each plate is a small Canvas2D function that loops in 4 seconds. Cards are generated from [`public/styles.json`](public/styles.json), which is also published at `/styles.json`.

## Run it locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173. `npm run dev` regenerates the catalog, then starts Vite.

```bash
npm test          # regenerates the catalog and checks ids, palettes, and renderers
npm run build     # typecheck + static build into dist/
npm run preview   # serve dist/ at http://127.0.0.1:4173
```

## Host it

`npm run build` writes a static `dist/` folder. Upload that folder anywhere that can serve files:

- Netlify, Cloudflare Pages, GitHub Pages, S3, or nginx
- No rewrite rules. Detail views use a hash (`#/ghibli-painterly-sky`), so a static host is enough.

These URLs are part of the site, next to `index.html`:

- `/styles.json` — the catalog
- `/llms.txt` — a short guide plus every style id
- `/styles.md` — the same catalog in markdown

The authoring source is `src/data/catalog.ts`. Do not hand-edit the generated files. Change the catalog or a renderer, then run `npm run generate` (or any of the scripts above).

## Using this with Claude Code / AI editors

Point the agent at the catalog, not at a screen recording.

1. Hosted: give it the raw URL, for example `https://<your-host>/styles.json` or `https://<your-host>/llms.txt`.
2. In a repo: copy `public/styles.json` (and optionally `public/llms.txt`) into the video project, or point the agent at this repo.

`llms.txt` is the short map: what the site is, how to pick a style, the schema, and one line per id. `styles.json` is the full record. `styles.md` is the same content if the agent reads markdown more reliably than JSON.

Each record has:

- `id` — the name to ask for
- `bestSuitedFor` — niche, frame, and moment (hook, whole piece, lower third)
- `mood`, `palette` (hex), `motion` (speed, direction, easing, loop)
- `aspectRatios` — frames the composition is designed for
- `howToBuild` — After Effects, Premiere, DaVinci, CapCut, or stock search terms
- `presenter` — where the stand-in sits, and whether the silhouette is rim-lit or ink

Example prompt:

```text
use style alpha-black-gold-smoke for the hook
```

A longer one:

```text
Read styles.json. Use style alpha-black-gold-smoke for the first 3 seconds (9:16 hook) and ghibli-grass-meadow for the story middle. Match palette, motion, and howToBuild. Do not invent a different palette.
```

The preview functions are an ES module, separate from the page:

```ts
import { drawPresenter, renderPlate } from './src/render/index.ts';

renderPlate('alpha-black-gold-smoke', {
  ctx,
  w: 1280,
  h: 720,
  t, // seconds; the motion repeats every 4
  aspect: '16:9',
});
drawPresenter(ctx, 1280, 720, t, '16:9', 'rim', 'right');
```

`package.json` exports that module as `background-plates/render`. It needs a canvas (a browser, or another environment that provides `CanvasRenderingContext2D`). Agents that only edit a timeline should follow `howToBuild` and not try to run the canvas.

## What the page does

- Filter by category and by the frame a plate is designed for. Search matches name, id, mood, niche, and build notes.
- Toggle a seated presenter silhouette, a caption-safe overlay, and 16:9 / 9:16. Only plates in or near the viewport animate.
- Open a card for the full spec. **Copy style spec** puts that style's JSON on the clipboard. **Download 4s clip** records the canvas to webm when the browser supports MediaRecorder.

## Layout

- `src/data/catalog.ts` — style metadata
- `src/render/index.ts` — `renderPlate` and `drawPresenter`
- `src/render/plates/` — one render function per style
- `public/styles.json`, `public/llms.txt`, `public/styles.md` — generated
- `scripts/generate-catalog.ts`, `scripts/verify.ts`

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, CATALOG_VERSION, LOOP_SEC, SCHEMA_VERSION, STYLES, UPDATED } from '../src/data/catalog';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const documentation = [
  'Background plate catalog for talking-head and short-form video.',
  'Read styles[] and pick a style by id. Reproduce it from palette, motion, and howToBuild.',
  'loopDurationSec is 4 for every plate. Previews on the site are procedural canvas loops, not video files.',
  'aspectRatios lists the frames the composition is designed for. A preview can still be forced into the other frame.',
  'presenter.style "rim" is a dark suit with teal and gold edge light. "ink" is a flat silhouette for light plates.',
  'presenter.position16x9 is where the seated stand-in sits in 16:9. In 9:16 the stand-in is centered in the lower half.',
  'Optional code: import { renderPlate, drawPresenter } from the package export "./render" (source: src/render/index.ts).',
  'renderPlate(id, { ctx, w, h, t, aspect }) draws one frame. t is seconds. Then call drawPresenter if you want the stand-in.',
  'Do not treat Ramayana plates as depictions of a deity or as frames from a serial. They are original geometric motifs.',
  'Do not copy trademarks: no watch logos, no album covers, no network bugs, no studio characters.',
].join(' ');

const catalog = {
  schemaVersion: SCHEMA_VERSION,
  catalogVersion: CATALOG_VERSION,
  title: 'Background plate library',
  updated: UPDATED,
  loopDurationSec: LOOP_SEC,
  documentation,
  categories: CATEGORIES,
  styles: STYLES,
};

writeFileSync(join(pub, 'styles.json'), `${JSON.stringify(catalog, null, 2)}\n`);

const lines: string[] = [
  '# Plates',
  '',
  '> A catalog of looping motion-graphics background plates for talking-head YouTube (16:9) and Reels or Shorts (9:16).',
  '',
  'Each plate is a named style a creative director can browse and an AI video editor can reproduce. Live previews are drawn in the browser with Canvas2D. They loop every 4 seconds. There are no video files in the catalog.',
  '',
  '## How to use this',
  '',
  '- Read `styles.json` for the full record of every style, or stay on this page for the index.',
  '- Pick a style by its `id`, for example `alpha-black-gold-smoke`.',
  '- Match `palette` (hex), `motion` (speed, direction, easing, loop), and `howToBuild` (After Effects, Premiere, DaVinci, CapCut, or stock search terms).',
  '- `bestSuitedFor` says which niche and which moment (hook, whole piece, lower third) the plate is for.',
  '- The site composites a seated presenter silhouette and a caption-safe guide. Those are viewing aids. `howToBuild` describes the plate itself.',
  '- To redraw a preview in code: `renderPlate(id, { ctx, w, h, t, aspect })` from `src/render/index.ts`. `t` is seconds and the motion repeats every 4. Call `drawPresenter` afterwards if you want the same stand-in.',
  '',
  '## Schema',
  '',
  '- `schemaVersion`, `catalogVersion`, `loopDurationSec` (always 4), `categories[]` `{ id, label }`',
  '- `styles[]`: `id`, `name`, `category`, `categoryLabel`, `bestSuitedFor`, `mood[]`, `palette[]` (`#RRGGBB`), `motion` `{ speed, direction, easing, loop }`, `aspectRatios[]` (`16:9` or `9:16`), `howToBuild`, `presenter` `{ position16x9, style }`, `summary`',
  '',
  `Catalog version ${CATALOG_VERSION}. ${STYLES.length} styles.`,
  '',
  '## Styles',
  '',
];

for (const category of CATEGORIES) {
  lines.push(`### ${category.label}`, '');
  for (const style of STYLES.filter((item) => item.category === category.id)) {
    lines.push(`- [${style.id}](styles.md#${style.id}): ${style.summary}`);
  }
  lines.push('');
}

writeFileSync(join(pub, 'llms.txt'), `${lines.join('\n')}\n`);

const md: string[] = [
  '# Background plate catalog',
  '',
  `Version ${CATALOG_VERSION}, updated ${UPDATED}. ${STYLES.length} styles. Every plate loops in ${LOOP_SEC} seconds.`,
  '',
  'The machine-readable source is [`styles.json`](styles.json). This page is the same catalog in prose.',
  '',
  'Ramayana plates are original geometric motifs (temple silhouette, rays, bow streak, lotus, saffron silk). They are not deity likenesses and not frames from a film or serial.',
  '',
];

for (const category of CATEGORIES) {
  md.push(`# ${category.label}`, '');
  for (const style of STYLES.filter((item) => item.category === category.id)) {
    md.push(`## ${style.id}`, '');
    md.push(`**${style.name}**`, '');
    md.push(style.summary, '');
    md.push(`- Best suited for: ${style.bestSuitedFor}`);
    md.push(`- Mood: ${style.mood.join(', ')}`);
    md.push(`- Palette: ${style.palette.join(' ')}`);
    md.push(`- Motion: ${style.motion.speed}; ${style.motion.direction}; ${style.motion.easing}; ${style.motion.loop}`);
    md.push(`- Aspect ratios: ${style.aspectRatios.join(', ')}`);
    md.push(`- Presenter: ${style.presenter.position16x9} in 16:9, ${style.presenter.style} silhouette`);
    md.push(`- How to build: ${style.howToBuild}`);
    md.push('');
  }
}

writeFileSync(join(pub, 'styles.md'), `${md.join('\n')}\n`);
console.log(`Wrote ${STYLES.length} styles to public/styles.json, public/llms.txt, public/styles.md`);

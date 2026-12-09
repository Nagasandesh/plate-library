import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, STYLES } from '../src/data/catalog';
import { rendererIds } from '../src/render/index';
import type { CatalogFile } from '../src/types';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const errors: string[] = [];

function fail(message: string): void {
  errors.push(message);
}

const ids = STYLES.map((style) => style.id);
const idSet = new Set(ids);
if (ids.length < 50 || ids.length > 100) fail(`expected 50–100 styles, got ${ids.length}`);
if (idSet.size !== ids.length) fail('duplicate style ids');
if (new Set(STYLES.map((style) => style.name)).size !== STYLES.length) fail('duplicate style names');

const renderSet = new Set(rendererIds());
for (const id of ids) if (!renderSet.has(id)) fail(`missing renderer ${id}`);
for (const id of renderSet) if (!idSet.has(id)) fail(`renderer without catalog entry ${id}`);

const hex = /^#[0-9a-fA-F]{6}$/;
const categories = new Set(CATEGORIES.map((category) => category.id));
const counts = new Map<string, number>();
for (const style of STYLES) {
  if (!categories.has(style.category)) fail(`${style.id} has unknown category`);
  counts.set(style.category, (counts.get(style.category) ?? 0) + 1);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(style.id)) fail(`bad id ${style.id}`);
  if (style.mood.length < 3) fail(`${style.id} needs at least 3 mood tags`);
  if (style.palette.length < 3 || style.palette.some((color) => !hex.test(color))) fail(`${style.id} palette`);
  if (!style.bestSuitedFor || !style.summary || style.howToBuild.length < 40) fail(`${style.id} copy is thin`);
  if (style.aspectRatios.length === 0) fail(`${style.id} has no aspect ratio`);
  for (const ratio of style.aspectRatios) {
    if (ratio !== '16:9' && ratio !== '9:16') fail(`${style.id} bad ratio ${ratio}`);
  }
  for (const key of ['speed', 'direction', 'easing', 'loop'] as const) {
    if (!style.motion[key]) fail(`${style.id} motion.${key}`);
  }
}
for (const category of CATEGORIES) {
  if ((counts.get(category.id) ?? 0) < 4) fail(`category ${category.id} has fewer than 4 styles`);
}

const json = JSON.parse(readFileSync(join(pub, 'styles.json'), 'utf8')) as CatalogFile;
const jsonIds = json.styles.map((style) => style.id);
if (jsonIds.join('|') !== ids.join('|')) fail('styles.json ids diverge from catalog.ts');
if (json.loopDurationSec !== 4) fail('loopDurationSec');
if (!json.documentation.includes('renderPlate')) fail('styles.json documentation');

const llms = readFileSync(join(pub, 'llms.txt'), 'utf8');
const markdown = readFileSync(join(pub, 'styles.md'), 'utf8');
for (const id of ids) {
  if (!llms.includes(id)) fail(`llms.txt missing ${id}`);
  if (!markdown.includes(`## ${id}`)) fail(`styles.md missing ${id}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Verified ${ids.length} styles, renderers, styles.json, llms.txt, and styles.md`);

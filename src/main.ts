import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/500-italic.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import type { Aspect, CatalogFile, PlateStyle } from './types';
import { renderPlate, drawPresenter, rendererIds } from './render/index';
import { canRecord, mountPreview, recordLoop, type PreviewHandle } from './ui/preview';

interface ViewState {
  query: string;
  categories: Set<string>;
  format: 'all' | Aspect;
  aspect: Aspect;
  presenter: boolean;
  caption: boolean;
}

const state: ViewState = {
  query: '',
  categories: new Set(),
  format: 'all',
  aspect: '16:9',
  presenter: true,
  caption: false,
};

const handles = new Map<string, PreviewHandle>();
let catalog: CatalogFile;
let detailHandle: PreviewHandle | null = null;
let openId: string | null = null;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function haystack(style: PlateStyle): string {
  return [
    style.id.replaceAll('-', ' '),
    style.name,
    style.category,
    style.categoryLabel,
    style.bestSuitedFor,
    style.summary,
    style.howToBuild,
    style.mood.join(' '),
    style.palette.join(' '),
  ]
    .join(' ')
    .toLowerCase();
}

function matches(style: PlateStyle): boolean {
  if (state.categories.size && !state.categories.has(style.category)) return false;
  if (state.format !== 'all' && !style.aspectRatios.includes(state.format)) return false;
  if (state.query && !haystack(style).includes(state.query)) return false;
  return true;
}

async function loadCatalog(): Promise<CatalogFile> {
  const url = new URL('styles.json', document.baseURI);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url.href}`);
  return (await res.json()) as CatalogFile;
}

function injectJsonLd(data: CatalogFile): void {
  const script = el('script');
  script.type = 'application/ld+json';
  script.id = 'plate-jsonld';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: data.title,
    numberOfItems: data.styles.length,
    itemListElement: data.styles.map((style, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        identifier: style.id,
        name: style.name,
        description: style.summary,
        keywords: style.mood.join(', '),
        genre: style.categoryLabel,
      },
    })),
  });
  document.head.append(script);
}

function toast(message: string): void {
  const node = document.querySelector('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  window.setTimeout(() => node.classList.remove('show'), 1800);
}

function applyFilters(): void {
  const grid = document.querySelector('#grid');
  if (!grid) return;
  let shown = 0;
  for (const style of catalog.styles) {
    const card = grid.querySelector<HTMLElement>(`[data-style-id="${style.id}"]`);
    if (!card) continue;
    const on = matches(style);
    card.hidden = !on;
    if (on) shown += 1;
  }
  grid.setAttribute('data-aspect', state.aspect);
  const count = document.querySelector('#count');
  if (count) {
    count.textContent =
      shown === catalog.styles.length
        ? `${shown} plates`
        : `${shown} of ${catalog.styles.length} plates`;
  }
  const empty = document.querySelector<HTMLElement>('#empty');
  if (empty) empty.hidden = shown !== 0;
  for (const style of catalog.styles) {
    const handle = handles.get(style.id);
    const preview = grid.querySelector<HTMLElement>(`[data-style-id="${style.id}"] .preview`);
    if (preview) preview.dataset.aspect = state.aspect;
    handle?.update({
      aspect: state.aspect,
      presenter: state.presenter,
      presenterStyle: style.presenter.style,
      presenterPos: style.presenter.position16x9,
    });
  }
  document.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((button) => {
    const id = button.dataset.cat ?? '';
    const on = id === 'all' ? state.categories.size === 0 : state.categories.has(id);
    button.setAttribute('aria-pressed', String(on));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-format]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.format === state.format));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-aspect]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.aspect === state.aspect));
  });
  document.querySelector('#presenter')?.setAttribute('aria-pressed', String(state.presenter));
  document.querySelector('#caption')?.setAttribute('aria-pressed', String(state.caption));
  document.querySelectorAll<HTMLElement>('.safe').forEach((node) => {
    node.hidden = !state.caption;
    const preview = node.closest('.preview');
    if (preview) node.dataset.aspect = preview.getAttribute('data-aspect') ?? state.aspect;
  });
  if (openId) syncDetail(openId);
}

function buildCard(style: PlateStyle): HTMLElement {
  const card = el('article', 'card');
  card.dataset.styleId = style.id;
  const hit = el('button', 'card-hit');
  hit.type = 'button';
  hit.setAttribute('aria-label', `Open ${style.name}`);
  const preview = el('div', 'preview');
  preview.dataset.aspect = state.aspect;
  const canvas = el('canvas');
  const safe = safeOverlay();
  preview.append(canvas, safe);
  hit.append(preview);
  const body = el('div', 'card-body');
  body.append(el('p', 'kicker', style.categoryLabel));
  body.append(el('h2', 'card-title', style.name));
  body.append(el('p', 'best', style.bestSuitedFor));
  const tags = el('ul', 'tags');
  for (const mood of style.mood.slice(0, 3)) {
    tags.append(el('li', '', mood));
  }
  const swatches = el('div', 'swatches');
  for (const hex of style.palette.slice(0, 5)) {
    const dot = el('span', 'swatch');
    dot.style.background = hex;
    dot.title = hex;
    swatches.append(dot);
  }
  body.append(tags, swatches);
  card.append(hit, body);
  hit.addEventListener('click', () => openDetail(style.id));
  handles.set(
    style.id,
    mountPreview(canvas, {
      styleId: style.id,
      aspect: state.aspect,
      presenter: state.presenter,
      presenterStyle: style.presenter.style,
      presenterPos: style.presenter.position16x9,
      quality: 'card',
    }),
  );
  return card;
}

function safeOverlay(): HTMLElement {
  const safe = el('div', 'safe');
  safe.hidden = !state.caption;
  safe.dataset.aspect = state.aspect;
  const frame = el('div', 'safe-rect');
  frame.append(el('span', 'safe-label', 'caption safe'));
  safe.append(frame);
  return safe;
}

function renderShell(root: HTMLElement): void {
  const header = el('header', 'top');
  const brand = el('div', 'brand');
  brand.append(el('p', 'eyebrow', 'Motion reference'));
  const title = el('h1', 'wordmark');
  title.append(document.createTextNode('Plates'));
  const em = el('em', '', ' for the back of the shot');
  title.append(em);
  brand.append(title);
  brand.append(
    el(
      'p',
      'lede',
      'Looping background plates for talking-head video. Browse them behind a stand-in, or hand the catalog to an AI editor.',
    ),
  );
  const tools = el('div', 'tools');
  const searchLabel = el('label', 'search');
  searchLabel.append(el('span', 'sr', 'Search plates'));
  const input = el('input');
  input.id = 'search';
  input.type = 'search';
  input.placeholder = 'Search name, mood, niche, hex…';
  input.autocomplete = 'off';
  searchLabel.append(input);
  tools.append(searchLabel, el('p', 'count', ''));
  const count = tools.querySelector('.count');
  if (count) count.id = 'count';

  const filters = el('div', 'filters');
  const chips = el('div', 'chips');
  chips.append(chip('all', 'All'));
  for (const category of catalog.categories) chips.append(chip(category.id, category.label));
  filters.append(chips);
  filters.append(segment('format', 'Designed for', [
    ['all', 'Any'],
    ['16:9', '16:9'],
    ['9:16', '9:16'],
  ]));
  filters.append(segment('aspect', 'Preview', [
    ['16:9', '16:9'],
    ['9:16', '9:16'],
  ]));
  const presenter = el('button', 'toggle');
  presenter.id = 'presenter';
  presenter.type = 'button';
  presenter.textContent = 'Presenter';
  const caption = el('button', 'toggle');
  caption.id = 'caption';
  caption.type = 'button';
  caption.textContent = 'Caption safe';
  filters.append(presenter, caption);

  header.append(brand, tools, filters);

  const grid = el('div', 'grid');
  grid.id = 'grid';
  for (const style of catalog.styles) grid.append(buildCard(style));

  const empty = el('p', 'empty', 'No plates match that filter.');
  empty.id = 'empty';
  empty.hidden = true;

  const footer = el('footer', 'foot');
  footer.append(el('p', '', 'Catalog files for people and for agents.'));
  const links = el('p', 'foot-links');
  for (const [href, label] of [
    ['styles.json', 'styles.json'],
    ['llms.txt', 'llms.txt'],
    ['styles.md', 'styles.md'],
  ] as const) {
    const a = el('a', '', label);
    a.href = new URL(href, document.baseURI).href;
    links.append(a);
  }
  footer.append(links);

  const dialog = el('dialog', 'detail-dialog');
  dialog.id = 'detail';
  const toastNode = el('div', 'toast');
  toastNode.id = 'toast';
  toastNode.setAttribute('role', 'status');

  root.append(header, grid, empty, footer, dialog, toastNode);

  input.addEventListener('input', () => {
    state.query = input.value.trim().toLowerCase();
    applyFilters();
  });
  presenter.addEventListener('click', () => {
    state.presenter = !state.presenter;
    applyFilters();
  });
  caption.addEventListener('click', () => {
    state.caption = !state.caption;
    applyFilters();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDetail();
  });
  dialog.addEventListener('close', () => {
    openId = null;
    detailHandle?.destroy();
    detailHandle = null;
    if (location.hash.startsWith('#/')) history.pushState(null, '', location.pathname + location.search);
  });
  window.addEventListener('hashchange', readHash);
  window.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
      event.preventDefault();
      input.focus();
    }
  });
}

function chip(id: string, label: string): HTMLButtonElement {
  const button = el('button', 'chip', label);
  button.type = 'button';
  button.dataset.cat = id;
  button.addEventListener('click', () => {
    if (id === 'all') state.categories.clear();
    else if (state.categories.has(id)) state.categories.delete(id);
    else state.categories.add(id);
    applyFilters();
  });
  return button;
}

function segment(kind: 'format' | 'aspect', label: string, options: Array<[string, string]>): HTMLElement {
  const wrap = el('div', 'seg');
  wrap.append(el('span', 'seg-label', label));
  for (const [value, text] of options) {
    const button = el('button', '', text);
    button.type = 'button';
    if (kind === 'format') button.dataset.format = value;
    else button.dataset.aspect = value;
    button.addEventListener('click', () => {
      if (kind === 'format') state.format = value as ViewState['format'];
      else state.aspect = value as Aspect;
      applyFilters();
    });
    wrap.append(button);
  }
  return wrap;
}

function findStyle(id: string): PlateStyle | undefined {
  return catalog.styles.find((style) => style.id === id);
}

function openDetail(id: string): void {
  const style = findStyle(id);
  if (!style) return;
  openId = id;
  const next = `#/${id}`;
  if (location.hash !== next) history.pushState(null, '', next);
  const dialog = document.querySelector<HTMLDialogElement>('#detail');
  if (!dialog) return;
  renderDetail(style);
  if (!dialog.open) dialog.showModal();
}

function closeDetail(): void {
  document.querySelector<HTMLDialogElement>('#detail')?.close();
}

function syncDetail(id: string): void {
  const style = findStyle(id);
  if (!style || !detailHandle) return;
  detailHandle.update({
    aspect: state.aspect,
    presenter: state.presenter,
    presenterStyle: style.presenter.style,
    presenterPos: style.presenter.position16x9,
  });
  const preview = document.querySelector<HTMLElement>('#detail .preview');
  if (preview) preview.dataset.aspect = state.aspect;
  const safe = document.querySelector<HTMLElement>('#detail .safe');
  if (safe) {
    safe.hidden = !state.caption;
    safe.dataset.aspect = state.aspect;
  }
  const note = document.querySelector('#ratio-note');
  if (note) {
    const outside = !style.aspectRatios.includes(state.aspect);
    note.textContent = outside
      ? `Designed for ${style.aspectRatios.join(' and ')}. This preview is forced to ${state.aspect}.`
      : '';
  }
  document.querySelectorAll<HTMLButtonElement>('#detail [data-sync]').forEach((button) => {
    const on = button.dataset.sync === 'presenter' ? state.presenter : state.caption;
    button.setAttribute('aria-pressed', String(on));
  });
}

function renderDetail(style: PlateStyle): void {
  const dialog = document.querySelector('#detail');
  if (!dialog) return;
  detailHandle?.destroy();
  dialog.replaceChildren();
  dialog.setAttribute('aria-labelledby', 'detail-title');
  const shell = el('div', 'detail');
  shell.dataset.styleId = style.id;

  const stage = el('div', 'detail-stage');
  const preview = el('div', 'preview');
  preview.dataset.aspect = state.aspect;
  const canvas = el('canvas');
  const safe = safeOverlay();
  preview.append(canvas, safe);
  const bar = el('div', 'detail-bar');
  const aspectBtn = el('button', 'toggle', state.aspect === '16:9' ? 'Preview 9:16' : 'Preview 16:9');
  aspectBtn.type = 'button';
  const presenterBtn = el('button', 'toggle', 'Presenter');
  presenterBtn.type = 'button';
  presenterBtn.dataset.sync = 'presenter';
  const captionBtn = el('button', 'toggle', 'Caption safe');
  captionBtn.type = 'button';
  captionBtn.dataset.sync = 'caption';
  const download = el('button', 'solid', 'Download 4s clip');
  download.type = 'button';
  if (!canRecord()) {
    download.disabled = true;
    download.title = 'MediaRecorder webm is not available in this browser';
  }
  bar.append(aspectBtn, presenterBtn, captionBtn, download);
  const ratio = el('p', 'ratio-note', '');
  ratio.id = 'ratio-note';
  stage.append(preview, bar, ratio);

  const copy = el('div', 'detail-copy');
  const close = el('button', 'close', 'Close');
  close.type = 'button';
  copy.append(close);
  copy.append(el('p', 'kicker', style.categoryLabel));
  const title = el('h2', 'detail-title', style.name);
  title.id = 'detail-title';
  copy.append(title);
  const idRow = el('p', 'slug', style.id);
  copy.append(idRow);
  copy.append(el('p', 'best', style.bestSuitedFor));
  copy.append(el('p', 'summary', style.summary));
  const moods = el('ul', 'tags');
  for (const mood of style.mood) moods.append(el('li', '', mood));
  copy.append(moods);
  const palette = el('div', 'palette');
  for (const hex of style.palette) {
    const row = el('span', 'hex');
    const dot = el('i', 'swatch');
    dot.style.background = hex;
    row.append(dot, document.createTextNode(hex));
    palette.append(row);
  }
  copy.append(el('h3', '', 'Palette'), palette);
  const motion = el('dl', 'motion');
  for (const [key, value] of Object.entries(style.motion)) {
    motion.append(el('dt', '', key), el('dd', '', value));
  }
  copy.append(el('h3', '', 'Motion'), motion);
  copy.append(el('h3', '', 'Aspect ratios'), el('p', '', style.aspectRatios.join(', ')));
  copy.append(
    el('h3', '', 'Presenter'),
    el('p', '', `${style.presenter.position16x9} in 16:9, ${style.presenter.style} silhouette. 9:16 centers the stand-in.`),
  );
  copy.append(el('h3', '', 'How to build'), el('p', 'build', style.howToBuild));
  const copyBtn = el('button', 'solid', 'Copy style spec');
  copyBtn.type = 'button';
  copy.append(copyBtn);
  shell.append(stage, copy);
  dialog.append(shell);

  detailHandle = mountPreview(
    canvas,
    {
      styleId: style.id,
      aspect: state.aspect,
      presenter: state.presenter,
      presenterStyle: style.presenter.style,
      presenterPos: style.presenter.position16x9,
      quality: 'detail',
    },
    true,
  );
  syncDetail(style.id);

  close.addEventListener('click', closeDetail);
  aspectBtn.addEventListener('click', () => {
    state.aspect = state.aspect === '16:9' ? '9:16' : '16:9';
    aspectBtn.textContent = state.aspect === '16:9' ? 'Preview 9:16' : 'Preview 16:9';
    applyFilters();
  });
  presenterBtn.addEventListener('click', () => {
    state.presenter = !state.presenter;
    applyFilters();
  });
  captionBtn.addEventListener('click', () => {
    state.caption = !state.caption;
    applyFilters();
  });
  copyBtn.addEventListener('click', () => void copySpec(style, copyBtn));
  download.addEventListener('click', () => void downloadClip(style, canvas, download));
}

async function copySpec(style: PlateStyle, button: HTMLButtonElement): Promise<void> {
  const text = JSON.stringify(style, null, 2);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = el('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  button.textContent = 'Copied';
  toast(`Copied ${style.id}`);
  window.setTimeout(() => {
    button.textContent = 'Copy style spec';
  }, 1400);
}

async function downloadClip(style: PlateStyle, canvas: HTMLCanvasElement, button: HTMLButtonElement): Promise<void> {
  button.disabled = true;
  button.textContent = 'Recording 4s…';
  detailHandle?.restart();
  try {
    const blob = await recordLoop(canvas, 4);
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = `${style.id}-4s.webm`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Saved a 4 second webm');
  } catch (err) {
    toast(err instanceof Error ? err.message : 'Could not record');
  } finally {
    button.disabled = !canRecord();
    button.textContent = 'Download 4s clip';
  }
}

function readHash(): void {
  const hash = location.hash;
  if (hash === '#audit') {
    void runAudit();
    return;
  }
  const id = hash.startsWith('#/') ? decodeURIComponent(hash.slice(2)) : '';
  if (id && findStyle(id)) openDetail(id);
  else if (openId) closeDetail();
}

async function runAudit(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  const report = el('pre', 'audit');
  root?.append(report);
  report.textContent = 'Auditing renderers…';
  const errors: string[] = [];
  const canvas = el('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    report.textContent = 'no canvas';
    return;
  }
  const ids = new Set(rendererIds());
  for (const style of catalog.styles) {
    if (!ids.has(style.id)) errors.push(`missing renderer ${style.id}`);
  }
  for (const id of ids) {
    if (!findStyle(id)) errors.push(`renderer without catalog ${id}`);
  }
  for (const id of catalog.styles.map((style) => style.id)) {
    for (const t of [0, 1.25, 2.5, 3.9]) {
      for (const aspect of ['16:9', '9:16'] as const) {
        canvas.width = aspect === '16:9' ? 320 : 180;
        canvas.height = aspect === '16:9' ? 180 : 320;
        try {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          renderPlate(id, { ctx, w: canvas.width, h: canvas.height, t, aspect });
          const style = findStyle(id);
          if (style) {
            drawPresenter(ctx, canvas.width, canvas.height, t, aspect, style.presenter.style, style.presenter.position16x9);
          }
        } catch (err) {
          errors.push(`${id} ${aspect} t=${t}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
  }
  report.textContent = errors.length ? errors.join('\n') : `OK ${catalog.styles.length} styles`;
  report.dataset.audit = errors.length ? 'fail' : 'ok';

  const cols = 5;
  const cw = 320;
  const ch = 180;
  const label = 22;
  const rows = Math.ceil(catalog.styles.length / cols);
  const sheet = el('canvas', 'sheet');
  sheet.width = cols * cw;
  sheet.height = rows * (ch + label);
  const sctx = sheet.getContext('2d');
  const off = el('canvas');
  off.width = cw;
  off.height = ch;
  const octx = off.getContext('2d');
  if (sctx && octx) {
    sctx.fillStyle = '#111';
    sctx.fillRect(0, 0, sheet.width, sheet.height);
    catalog.styles.forEach((style, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = col * cw;
      const y = row * (ch + label);
      octx.setTransform(1, 0, 0, 1, 0, 0);
      octx.clearRect(0, 0, cw, ch);
      try {
        renderPlate(style.id, { ctx: octx, w: cw, h: ch, t: 1.6, aspect: '16:9' });
        drawPresenter(octx, cw, ch, 1.6, '16:9', style.presenter.style, style.presenter.position16x9);
      } catch {
        octx.fillStyle = '#602';
        octx.fillRect(0, 0, cw, ch);
      }
      sctx.drawImage(off, x, y + label);
      sctx.fillStyle = '#f3efe6';
      sctx.font = '14px sans-serif';
      sctx.fillText(style.id, x + 8, y + 16);
    });
    root?.append(sheet);
  }
}

async function main(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  if (!root) return;
  try {
    catalog = await loadCatalog();
  } catch (err) {
    root.append(el('p', 'empty', err instanceof Error ? err.message : 'Failed to load styles.json'));
    return;
  }
  await document.fonts.load('500 16px Outfit');
  await document.fonts.load('600 32px Fraunces');
  injectJsonLd(catalog);
  renderShell(root);
  applyFilters();
  readHash();
}

void main();

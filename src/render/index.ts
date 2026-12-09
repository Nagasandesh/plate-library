import type { PlateContext, PlateRenderer } from '../types';
import { aePlates } from './plates/ae';
import { alphaPlates } from './plates/alpha';
import { animePlates } from './plates/anime';
import { billionairePlates } from './plates/billionaire';
import { broadcastPlates } from './plates/broadcast';
import { classicPlates } from './plates/classic';
import { genzPlates } from './plates/genz';
import { ghibliPlates } from './plates/ghibli';
import { jitterPlates } from './plates/jitter';
import { pinterestPlates } from './plates/pinterest';
import { pixelPlates } from './plates/pixel';
import { ramayanaPlates } from './plates/ramayana';
import { romcomPlates } from './plates/romcom';

export const renderers: Record<string, PlateRenderer> = {
  ...classicPlates,
  ...alphaPlates,
  ...billionairePlates,
  ...genzPlates,
  ...romcomPlates,
  ...ghibliPlates,
  ...pixelPlates,
  ...animePlates,
  ...ramayanaPlates,
  ...jitterPlates,
  ...aePlates,
  ...pinterestPlates,
  ...broadcastPlates,
};

export function rendererIds(): string[] {
  return Object.keys(renderers);
}

/** Draw one frame of a plate. `t` is seconds; the motion repeats every 4. */
export function renderPlate(id: string, c: PlateContext): void {
  const draw = renderers[id];
  if (!draw) throw new Error(`No renderer for style "${id}"`);
  draw(c);
}

export { drawPresenter } from './presenter';
export type { Aspect, PlateContext, PlateRenderer, PresenterPos, PresenterStyle } from '../types';

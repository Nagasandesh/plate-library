export type Aspect = '16:9' | '9:16';
export type PresenterStyle = 'rim' | 'ink';
export type PresenterPos = 'left' | 'right' | 'center';

export interface MotionSpec {
  speed: string;
  direction: string;
  easing: string;
  loop: string;
}

export interface PlateStyle {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  bestSuitedFor: string;
  mood: string[];
  palette: string[];
  motion: MotionSpec;
  aspectRatios: Aspect[];
  howToBuild: string;
  presenter: {
    position16x9: PresenterPos;
    style: PresenterStyle;
  };
  summary: string;
}

export interface PlateContext {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds. Motion is designed to repeat every 4 seconds. */
  t: number;
  aspect: Aspect;
}

export type PlateRenderer = (c: PlateContext) => void;

export interface CatalogFile {
  schemaVersion: string;
  catalogVersion: string;
  title: string;
  updated: string;
  loopDurationSec: number;
  documentation: string;
  categories: { id: string; label: string }[];
  styles: PlateStyle[];
}

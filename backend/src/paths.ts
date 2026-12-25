import { join } from 'node:path';

/** La carpeta backend/, tanto desde src/ como desde dist/. */
export const ROOT = join(import.meta.dirname, '..');
export const DATA_DIR = join(ROOT, 'data');
export const STORAGE_DIR = join(ROOT, 'storage');
export const WEB_DIR = join(
  ROOT,
  '..',
  'frontend',
  'dist',
  'frontend',
  'browser',
);

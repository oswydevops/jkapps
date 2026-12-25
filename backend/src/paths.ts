import { join } from 'node:path';

/** La API se arranca siempre desde la carpeta backend/. */
export const ROOT = process.cwd();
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

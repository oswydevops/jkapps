import type { Lang } from '../core/i18n';
import { screenOf } from './scene-3d';

/** Imágenes de public/img. Las que muestran una pantalla tienen una versión por idioma. */
const SERVICES = ['moviles', 'web', 'gestion', 'backend'];

export function serviceImage(id: string, lang: Lang): string | null {
  if (!SERVICES.includes(id)) return null;
  return `img/servicio-${id}${id === 'moviles' ? `-${lang}` : ''}.webp`;
}

export const appImage = (slug: string, lang: Lang): string | null =>
  screenOf(slug) && `img/app-${slug}-${lang}.webp`;

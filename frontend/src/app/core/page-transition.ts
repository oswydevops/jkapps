import type { ViewTransitionInfo } from '@angular/router';

let running: Promise<unknown> = Promise.resolve();

/** Se cumple cuando no hay ningún cambio de página animándose. */
export const pageSettled = () => running;

let press = { x: 0, y: 0, at: -Infinity };
addEventListener(
  'pointerdown',
  (e) => (press = { x: e.clientX, y: e.clientY, at: performance.now() }),
  { capture: true, passive: true },
);

/** La página nueva se abre en círculo (styles.css) desde donde se pulsó, o desde el menú. */
export function onPageTransition({ transition }: ViewTransitionInfo): void {
  running = transition.finished.catch(() => undefined);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition();
    return;
  }
  const recent = performance.now() - press.at < 1500;
  const x = recent ? press.x : innerWidth / 2;
  const y = recent ? press.y : 60;
  // Hasta la esquina más lejana: así el círculo dura lo mismo se pulse donde se pulse.
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const { style } = document.documentElement;
  style.setProperty('--open-x', `${x}px`);
  style.setProperty('--open-y', `${y}px`);
  style.setProperty('--open-r', `${radius}px`);
}

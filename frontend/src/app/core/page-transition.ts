import type { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/** De izquierda a derecha, como las pestañas; la ficha de una app queda detrás de la lista. */
const ORDER = ['', 'servicios', 'apps', 'apps/:slug'];

let running: Promise<unknown> = Promise.resolve();

/** Se cumple cuando no hay ningún cambio de página animándose. */
export const pageSettled = () => running;

function depth(route: ActivatedRouteSnapshot): number {
  let leaf = route;
  while (leaf.firstChild) leaf = leaf.firstChild;
  return ORDER.indexOf(leaf.routeConfig?.path ?? '');
}

/** Da a la animación (styles.css) el sentido del cambio y el scroll de la página que sale. */
export function onPageTransition({ transition, from, to }: ViewTransitionInfo): void {
  running = transition.finished.catch(() => undefined);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition();
    return;
  }
  const root = document.documentElement;
  const before = scrollY;
  root.dataset['nav'] = depth(to) < depth(from) ? 'prev' : 'next';
  transition.ready.then(
    () => root.style.setProperty('--scrolled', `${scrollY - before}px`),
    () => undefined,
  );
}

import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { I18n, Lang } from '../core/i18n';
import { pageSettled } from '../core/page-transition';
import type { ScreenId } from '../three/screens';
import type { Stage } from '../three/stage';

export type SceneName = 'builder' | 'mascot' | ScreenId;

/** Pantalla 3D de una app, si está dibujada en three/screens.ts. */
export const screenOf = (slug: string): ScreenId | null =>
  slug === 'facturo' || slug === 'fleetora' ? slug : null;

interface Mounted {
  canvas: HTMLCanvasElement;
  scene: Stage;
  lang: Lang;
}

/**
 * Montar una escena bloquea la página unas décimas (contexto WebGL y shaders), así que cada una se
 * crea una sola vez: al salir de la vista se guarda en pausa y al volver aparece al instante.
 */
const scenes = new Map<SceneName, { pending: Promise<Mounted>; ready?: Mounted }>();

async function build(name: SceneName, canvas: HTMLCanvasElement, lang: Lang): Promise<Stage> {
  switch (name) {
    case 'builder':
      return new (await import('../three/builder-scene')).BuilderScene(canvas).warmUp();
    case 'mascot':
      return new (await import('../three/mascot-scene')).MascotScene(canvas).warmUp();
    default:
      return (await import('../three/phone-scene')).PhoneScene.create(canvas, name, lang);
  }
}

function obtain(name: SceneName, lang: Lang): Promise<Mounted> {
  const known = scenes.get(name);
  if (known) return known.pending;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.style.cssText = 'width:100%;height:100%;touch-action:pan-y';
  const pending = build(name, canvas, lang).then((scene) => ({ canvas, scene, lang }));
  const entry: { pending: Promise<Mounted>; ready?: Mounted } = { pending };
  scenes.set(name, entry);
  pending.then(
    (mounted) => (entry.ready = mounted),
    () => scenes.delete(name),
  );
  return pending;
}

/** Muestra una escena 3D cuando se acerca a la pantalla. */
@Component({
  selector: 'app-scene-3d',
  template: `
    @if (failed()) {
      <img src="favicon.svg" alt="" />
    } @else {
      <div #slot [class.ready]="mounted()"></div>
    }
  `,
  styles: `
    :host,
    div {
      display: block;
      width: 100%;
      height: 100%;
    }
    div {
      opacity: 0;
      transition: opacity 0.5s;
    }
    .ready {
      opacity: 1;
    }
    /* Una escena ya creada se ve desde el primer fotograma, también en la animación de página */
    .instant {
      transition: none;
    }
    img {
      width: 160px;
      margin: 20% auto 0;
    }
  `,
})
export class Scene3d {
  readonly scene = input.required<SceneName>();
  readonly label = input.required<string>();
  protected readonly failed = signal(false);
  protected readonly mounted = signal<Mounted | undefined>(undefined);
  private readonly slot = viewChild.required<ElementRef<HTMLElement>>('slot');

  constructor() {
    let destroyed = false;
    let observer: IntersectionObserver | undefined;
    const { lang } = inject(I18n);

    effect(() => {
      const mounted = this.mounted();
      const current = lang();
      if (!mounted) return;
      mounted.canvas.setAttribute('aria-label', this.label());
      if (mounted.lang === current) return;
      mounted.lang = current;
      mounted.scene.setLang(current);
    });

    const show = (mounted: Mounted) => {
      if (destroyed) return;
      this.slot().nativeElement.append(mounted.canvas);
      this.mounted.set(mounted);
    };

    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      observer?.disconnect();
      const canvas = this.mounted()?.canvas;
      // La vista nueva puede haberse llevado ya el lienzo.
      if (canvas && canvas.parentElement === this.slot().nativeElement) canvas.remove();
    });

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const slot = this.slot().nativeElement;
      const name = this.scene();
      const ready = scenes.get(name)?.ready;
      if (ready) {
        slot.classList.add('instant', 'ready');
        show(ready);
        return;
      }
      observer = new IntersectionObserver(
        async ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          // Nunca durante la animación de página: la cortaría.
          await pageSettled();
          if (destroyed) return;
          try {
            show(await obtain(name, lang()));
          } catch {
            if (!destroyed) this.failed.set(true);
          }
        },
        { rootMargin: '300px' },
      );
      observer.observe(slot);
    });
  }
}

import {
  Component,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DestroyRef } from '@angular/core';
import { I18n, Lang } from '../core/i18n';
import type { ScreenId } from '../three/screens';

export type SceneName = 'builder' | 'mascot' | ScreenId;

interface Mounted {
  dispose(): void;
  /** Solo las escenas con texto cambian con el idioma. */
  setLang?(lang: Lang): void;
}

async function load(name: SceneName, canvas: HTMLCanvasElement, lang: Lang): Promise<Mounted> {
  switch (name) {
    case 'builder':
      return new (await import('../three/builder-scene')).BuilderScene(canvas);
    case 'mascot':
      return new (await import('../three/mascot-scene')).MascotScene(canvas);
    default:
      return (await import('../three/phone-scene')).PhoneScene.create(canvas, name, lang);
  }
}

/** Monta una escena 3D cuando se acerca a la pantalla y la libera al salir de la vista. */
@Component({
  selector: 'app-scene-3d',
  template: `
    @if (failed()) {
      <img src="favicon.svg" alt="" />
    } @else {
      <canvas #canvas role="img" [attr.aria-label]="label()"></canvas>
    }
  `,
  styles: `
    :host,
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    canvas {
      touch-action: pan-y;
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
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    let destroyed = false;
    let mounted: Mounted | undefined;
    const { lang } = inject(I18n);
    effect(() => {
      const current = lang();
      mounted?.setLang?.(current);
    });
    let observer: IntersectionObserver | undefined;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      observer?.disconnect();
      mounted?.dispose();
    });

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const canvas = this.canvas().nativeElement;
      observer = new IntersectionObserver(
        async ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          try {
            const initial = lang();
            const created = await load(this.scene(), canvas, initial);
            if (destroyed) created.dispose();
            else {
              mounted = created;
              // Por si el idioma cambió mientras cargaba la escena.
              if (lang() !== initial) mounted.setLang?.(lang());
            }
          } catch {
            if (!destroyed) this.failed.set(true);
          }
        },
        { rootMargin: '300px' },
      );
      observer.observe(canvas);
    });
  }
}

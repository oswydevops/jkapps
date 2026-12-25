import {
  ACESFilmicToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three';
import type { Lang } from '../core/i18n';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Base de las escenas: tamaño, bucle y arrastre. Viven tanto como la página (ver ui/scene-3d.ts).
 * El bucle solo corre con el lienzo en pantalla y la pestaña visible.
 */
export abstract class Stage {
  protected readonly scene = new Scene();
  protected readonly camera = new PerspectiveCamera(30, 1, 0.1, 60);
  protected readonly renderer: WebGLRenderer;
  /** Posición del puntero, de -1 a 1. */
  protected readonly pointer = new Vector2(0, 0);
  protected pointerInside = false;
  protected dragging = false;
  protected yaw = 0;
  protected yawVelocity = 0;
  protected readonly still = reducedMotion();

  private frame = 0;
  private last = 0;
  private slowFrames = 0;
  private time = 0;
  private visible = false;
  private dragDistance = 0;
  private lastX = 0;
  private readonly resizeObserver = new ResizeObserver(() => this.resize());
  private readonly visibility = new IntersectionObserver(([entry]) => {
    this.visible = entry.isIntersecting;
    if (!this.visible) this.dragging = this.pointerInside = false;
    this.schedule();
  });

  constructor(protected readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.toneMapping = ACESFilmicToneMapping;

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerup', (e) => this.onUp(e));
    canvas.addEventListener('pointercancel', () => (this.dragging = false));
    canvas.addEventListener('pointerleave', () => (this.pointerInside = false));
    document.addEventListener('visibilitychange', () => this.schedule());
  }

  /** Lo llama cada escena cuando su contenido está listo. */
  protected start(): void {
    this.resizeObserver.observe(this.canvas);
    this.visibility.observe(this.canvas);
  }

  /** Prepara los shaders en segundo plano, para que el primer fotograma no congele la página. */
  async warmUp(): Promise<this> {
    await this.renderer.compileAsync(this.scene, this.camera);
    return this;
  }

  protected abstract update(delta: number, time: number): void;
  protected onResize(_aspect: number): void {}
  protected onTap(): void {}

  /** Solo lo implementan las escenas con texto. */
  setLang(_lang: Lang): void {}

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const ratio = this.renderer.getPixelRatio();
    const same =
      this.canvas.width === Math.floor(width * ratio) &&
      this.canvas.height === Math.floor(height * ratio);
    if (!width || !height || same) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.onResize(this.camera.aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
  }

  private schedule(): void {
    cancelAnimationFrame(this.frame);
    if (!this.visible || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    const delta = Math.min((now - this.last) / 1000, 0.05);
    this.adapt(now - this.last);
    this.last = now;
    this.time += delta;
    this.update(delta, this.time);
    this.renderer.render(this.scene, this.camera);
    this.frame = requestAnimationFrame(this.tick);
  };

  /** Si el equipo no llega a unos 40 fotogramas por segundo, baja la resolución del lienzo. */
  private adapt(elapsed: number): void {
    this.slowFrames = elapsed > 25 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    const ratio = this.renderer.getPixelRatio();
    if (this.slowFrames < 30 || ratio <= 1) return;
    this.slowFrames = 0;
    this.renderer.setPixelRatio(Math.max(1, ratio - 0.25));
  }

  private track(e: PointerEvent): void {
    const box = this.canvas.getBoundingClientRect();
    this.pointer.set(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      -((e.clientY - box.top) / box.height) * 2 + 1,
    );
    this.pointerInside = true;
  }

  private onDown(e: PointerEvent): void {
    this.track(e);
    this.dragging = true;
    this.dragDistance = 0;
    this.lastX = e.clientX;
    this.canvas.setPointerCapture(e.pointerId);
  }

  private onMove(e: PointerEvent): void {
    this.track(e);
    if (!this.dragging) return;
    const dx = e.clientX - this.lastX;
    this.lastX = e.clientX;
    this.dragDistance += Math.abs(dx);
    this.yawVelocity = dx * 0.006;
    this.yaw += this.yawVelocity;
  }

  private onUp(e: PointerEvent): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.dragDistance < 6) this.onTap();
    if (e.pointerType !== 'mouse') this.pointerInside = false;
  }
}

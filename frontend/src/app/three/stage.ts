import {
  ACESFilmicToneMapping,
  Material,
  Mesh,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  Texture,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Base de las escenas: tamaño, bucle, arrastre y limpieza.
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
  private time = 0;
  private visible = false;
  private dragDistance = 0;
  private lastX = 0;
  private readonly abort = new AbortController();
  private readonly resizeObserver = new ResizeObserver(() => this.resize());
  private readonly visibility = new IntersectionObserver(([entry]) => {
    this.visible = entry.isIntersecting;
    this.schedule();
  });

  constructor(protected readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.toneMapping = ACESFilmicToneMapping;

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const { signal } = this.abort;
    canvas.addEventListener('pointerdown', (e) => this.onDown(e), { signal });
    canvas.addEventListener('pointermove', (e) => this.onMove(e), { signal });
    canvas.addEventListener('pointerup', (e) => this.onUp(e), { signal });
    canvas.addEventListener('pointercancel', () => (this.dragging = false), { signal });
    canvas.addEventListener('pointerleave', () => (this.pointerInside = false), { signal });
    document.addEventListener('visibilitychange', () => this.schedule(), { signal });
  }

  /** Lo llama cada escena cuando su contenido está listo. */
  protected start(): void {
    this.resizeObserver.observe(this.canvas);
    this.visibility.observe(this.canvas);
  }

  protected abstract update(delta: number, time: number): void;
  protected onResize(_aspect: number): void {}
  protected onTap(): void {}

  dispose(): void {
    this.abort.abort();
    this.resizeObserver.disconnect();
    this.visibility.disconnect();
    cancelAnimationFrame(this.frame);
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat() as Material[]) {
        for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
        material.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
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
    this.last = now;
    this.time += delta;
    this.update(delta, this.time);
    this.renderer.render(this.scene, this.camera);
    this.frame = requestAnimationFrame(this.tick);
  };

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

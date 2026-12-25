import { Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Texture } from 'three';
import type { Lang } from '../core/i18n';
import { castShadows, clay, dressScene } from './laptop';
import { ScreenId, screenTexture } from './screens';
import { drawMark, face, fontsReady, loadImage, paint, roundedShape, slab } from './shapes';
import { Stage } from './stage';

const W = 2.06;
const H = 4.24;
const REST = -0.42;
const TURN = Math.PI * 2;

/** Teléfono de arcilla que se gira con el dedo o el ratón. */
export class PhoneScene extends Stage {
  private readonly phone = new Group();
  private readonly display: MeshBasicMaterial;
  private target = REST;

  static async create(
    canvas: HTMLCanvasElement,
    screen: ScreenId,
    lang: Lang,
  ): Promise<PhoneScene> {
    const [icon] = await Promise.all([loadImage(`/icons/facturo.webp`), fontsReady()]);
    return new PhoneScene(
      canvas,
      (language) => screenTexture(screen, icon, language),
      lang,
    ).warmUp();
  }

  private constructor(
    canvas: HTMLCanvasElement,
    private readonly draw: (lang: Lang) => Texture,
    lang: Lang,
  ) {
    super(canvas);
    dressScene(this.scene);
    // El teléfono flota: no necesita la sombra del suelo.
    this.scene.children.filter((o) => o instanceof Mesh).forEach((o) => (o.visible = false));

    const frame = new Mesh(slab(roundedShape(W + 0.1, H + 0.1, 0.38), 0.18, 0.06), clay(0x3a86bd));
    const w = W - 0.02;
    const h = H - 0.02;
    const inner = roundedShape(w, h, 0.31);
    this.display = new MeshBasicMaterial({ map: this.draw(lang), toneMapped: false });
    const display = new Mesh(face(inner, w, h), this.display);
    display.position.z = 0.152;

    const back = new Mesh(
      face(inner, w, h),
      new MeshStandardMaterial({
        map: paint(500, 1040, (ctx) => {
          ctx.fillStyle = '#2f7cb0';
          ctx.fillRect(0, 0, 500, 1040);
          drawMark(ctx, 150, 420, 200, '#d8f3fc', '#ff8a52');
          ctx.fillStyle = '#17425e';
          ctx.beginPath();
          ctx.roundRect(40, 40, 190, 190, 52);
          ctx.fill();
          ctx.fillStyle = '#08202f';
          for (const [x, y] of [
            [90, 92],
            [178, 92],
            [90, 178],
          ]) {
            ctx.beginPath();
            ctx.arc(x, y, 32, 0, 7);
            ctx.fill();
          }
        }),
        roughness: 0.5,
      }),
    );
    back.rotation.y = Math.PI;
    back.position.z = -0.152;
    const button = new Mesh(slab(roundedShape(0.05, 0.46, 0.02), 0.06, 0.012), clay(0xef6a2e));
    button.position.set(W / 2 + 0.12, 0.62, 0);

    this.phone.add(frame, display, back, button);
    castShadows(this.phone);
    this.phone.rotation.z = 0.07;
    this.yaw = this.still ? REST : REST - 1.6;
    this.scene.add(this.phone);
    this.start();
  }

  override setLang(lang: Lang): void {
    this.display.map?.dispose();
    this.display.map = this.draw(lang);
  }

  protected override onResize(aspect: number): void {
    this.camera.position.set(0, 0, Math.max(9.8, 9.8 * (0.66 / aspect)));
  }

  protected override onTap(): void {
    if (!this.still) this.target += TURN;
  }

  protected override update(delta: number, time: number): void {
    if (this.dragging) {
      // Al soltar vuelve al frente más cercano, sin deshacer las vueltas dadas.
      this.target = Math.round((this.yaw - REST) / TURN) * TURN + REST;
    } else {
      this.yaw += this.yawVelocity;
      this.yawVelocity *= Math.exp(-4 * delta);
      this.yaw = MathUtils.damp(this.yaw, this.target, 3.2, delta);
    }
    const sway = this.still ? 0 : Math.sin(time * 0.9);
    this.phone.rotation.y = this.yaw + sway * 0.05;
    this.phone.position.y = sway * 0.05;
    const tilt = this.pointerInside ? -this.pointer.y * 0.12 : 0.04;
    this.phone.rotation.x = MathUtils.damp(this.phone.rotation.x, tilt, 5, delta);
    this.canvas.style.cursor = this.dragging ? 'grabbing' : 'grab';
  }
}

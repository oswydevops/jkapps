import {
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from 'three';
import { buildLaptop, castShadows, clay, dressScene } from './laptop';
import { roundedShape, slab } from './shapes';
import { Stage } from './stage';

const REST = -0.42;

/** La laptop con cara: mira al puntero, parpadea y salta cuando la tocan. */
export class MascotScene extends Stage {
  private readonly model = new Group();
  private readonly eyes: Group[] = [];
  private readonly bars: Mesh[] = [];
  private readonly mouth = new Group();
  private readonly arrow: Mesh;
  private jump = 0;
  private growth: number;
  private readonly look = { x: 0, y: 0 };
  private readonly unlisten = new AbortController();

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    this.renderer.shadowMap.enabled = true;
    this.growth = this.still ? 1 : 0;
    dressScene(this.scene);

    const glow = new MeshStandardMaterial({
      color: 0x9fe0f5,
      emissive: 0x4fb4d8,
      emissiveIntensity: 0.4,
      roughness: 0.6,
    });
    const { root, screen } = buildLaptop(0x3a86bd, 0x1d4a68, glow);
    this.model.add(root);

    const ink = new MeshStandardMaterial({ color: 0x0a1218, roughness: 0.12 });
    const shine = new MeshBasicMaterial({ color: 0xffffff });
    for (const x of [-0.62, 0.3]) {
      const eye = new Group();
      eye.position.set(x, 0.26, 0.02);
      const ball = new Mesh(new SphereGeometry(0.17, 28, 20), ink);
      ball.scale.set(0.84, 1.12, 0.5);
      const spark = new Mesh(new SphereGeometry(0.038, 12, 10), shine);
      spark.position.set(-0.05, 0.08, 0.085);
      eye.add(ball, spark);
      this.eyes.push(eye);
      screen.add(eye);
    }

    const smile = new Shape()
      .moveTo(-0.3, 0.07)
      .quadraticCurveTo(0, -0.04, 0.3, 0.07)
      .quadraticCurveTo(0.22, -0.3, 0, -0.3)
      .quadraticCurveTo(-0.22, -0.3, -0.3, 0.07);
    const lips = new Mesh(new ShapeGeometry(smile, 24), new MeshBasicMaterial({ color: 0x1c1420 }));
    const tongue = new Shape()
      .moveTo(-0.17, -0.19)
      .quadraticCurveTo(0, -0.06, 0.17, -0.19)
      .quadraticCurveTo(0.1, -0.285, 0, -0.285)
      .quadraticCurveTo(-0.1, -0.285, -0.17, -0.19);
    const pink = new Mesh(
      new ShapeGeometry(tongue, 20),
      new MeshBasicMaterial({ color: 0xf07a5e }),
    );
    pink.position.z = 0.004;
    this.mouth.add(lips, pink);
    this.mouth.position.set(-0.16, -0.18, 0.02);
    screen.add(this.mouth);

    [0.16, 0.28, 0.46, 0.66].forEach((height, i) => {
      const geometry = slab(roundedShape(0.17, height, 0.035), 0.09, 0.018).translate(
        0,
        height / 2,
        0,
      );
      const bar = new Mesh(geometry, clay(0x23699b));
      bar.position.set(0.64 + i * 0.23, -0.84, 0.07);
      this.bars.push(bar);
      screen.add(bar);
    });

    // Flecha de crecimiento apoyada sobre el teclado.
    const trend = new Shape()
      .moveTo(-0.95, -0.42)
      .lineTo(-0.42, 0.06)
      .lineTo(-0.12, -0.16)
      .lineTo(0.42, 0.34)
      .lineTo(0.27, 0.49)
      .lineTo(0.86, 0.62)
      .lineTo(0.76, 0.03)
      .lineTo(0.6, 0.18)
      .lineTo(-0.1, -0.44)
      .lineTo(-0.4, -0.2)
      .lineTo(-0.82, -0.58)
      .closePath();
    this.arrow = new Mesh(
      new ExtrudeGeometry(trend, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.035,
        bevelThickness: 0.04,
        bevelSegments: 5,
      }),
      clay(0xef6a2e, 0.36),
    );
    this.arrow.position.set(0.72, 0.78, 0.52);
    this.model.add(this.arrow);
    [0.18, 0.3, 0.46].forEach((height, i) => {
      const bar = new Mesh(
        slab(roundedShape(0.26, height, 0.04), 0.2, 0.02).translate(0, height / 2, 0),
        clay(0xf58a52, 0.4),
      );
      bar.position.set(0.62 + i * 0.36, 0.15, 0.86);
      this.bars.push(bar);
      this.model.add(bar);
    });

    castShadows(this.model);
    this.scene.add(this.model);
    addEventListener(
      'pointermove',
      (e) => {
        const box = canvas.getBoundingClientRect();
        this.look.x = MathUtils.clamp((e.clientX - box.left - box.width / 2) / 500, -1, 1);
        this.look.y = MathUtils.clamp((e.clientY - box.top - box.height * 0.4) / 400, -1, 1);
      },
      { signal: this.unlisten.signal, passive: true },
    );
    this.yaw = REST;
    this.start();
  }

  protected override onResize(aspect: number): void {
    const distance = Math.max(8.6, 8.6 * (1.15 / aspect));
    this.camera.position.set(0, 0.34 * distance, 0.94 * distance);
    this.camera.lookAt(0, 0.96, 0);
  }

  protected override onTap(): void {
    if (this.still) return;
    this.jump = 1;
    this.growth = 0;
  }

  protected override update(delta: number, time: number): void {
    if (!this.dragging) {
      this.yaw += this.yawVelocity;
      this.yawVelocity *= Math.exp(-4 * delta);
      this.yaw = MathUtils.damp(this.yaw, REST, 1.6, delta);
    }
    this.yaw = MathUtils.clamp(this.yaw, -1.3, 0.9);
    this.model.rotation.y = this.yaw;

    this.jump = Math.max(0, this.jump - delta * 1.7);
    const hop = Math.sin(this.jump * Math.PI);
    this.model.position.y = hop * 0.42;
    this.model.scale.set(1 - hop * 0.03, 1 + hop * 0.05, 1 - hop * 0.03);
    this.mouth.scale.setScalar(1 + hop * 0.25);

    const blink = !this.still && time % 3.8 > 3.66 ? 0.08 : 1;
    for (const eye of this.eyes) {
      eye.scale.y = MathUtils.damp(eye.scale.y, blink, 34, delta);
      eye.position.y = MathUtils.damp(eye.position.y, 0.26 - this.look.y * 0.07, 7, delta);
    }
    [-0.62, 0.3].forEach((x, i) => {
      this.eyes[i].position.x = MathUtils.damp(
        this.eyes[i].position.x,
        x + this.look.x * 0.09,
        7,
        delta,
      );
    });

    this.growth = Math.min(1, this.growth + delta * 0.75);
    this.bars.forEach((bar, i) => {
      const t = MathUtils.clamp((this.growth - i * 0.08) / 0.5, 0, 1);
      bar.scale.y = Math.max(0.02, 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2));
    });
    const bob = this.still ? 0 : Math.sin(time * 1.4) * 0.045;
    this.arrow.position.y = 0.78 + bob + hop * 0.2;
    this.canvas.style.cursor = this.dragging ? 'grabbing' : 'pointer';
  }

  override dispose(): void {
    this.unlisten.abort();
    super.dispose();
  }
}

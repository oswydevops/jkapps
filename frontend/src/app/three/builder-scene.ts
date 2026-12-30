import {
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Raycaster,
  Shape,
  TorusGeometry,
  Vector3,
} from 'three';
import {
  SCREEN_H,
  SCREEN_W,
  buildLaptop,
  castShadows,
  satin,
  copper,
  dressScene,
  LIME,
  pedestal,
  tile,
} from './laptop';
import { drawMark } from './shapes';
import { Stage } from './stage';

const REST = -0.5;
type Ctx = CanvasRenderingContext2D;

function lines(ctx: Ctx, x: number, y: number, widths: number[], color: string, step = 38): void {
  ctx.fillStyle = color;
  widths.forEach((w, i) => {
    ctx.beginPath();
    ctx.roundRect(x, y + i * step, w, 14, 7);
    ctx.fill();
  });
}

function picture(ctx: Ctx, w: number, h: number): void {
  ctx.fillStyle = '#cfe9b4';
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.76);
  ctx.lineTo(w * 0.4, h * 0.38);
  ctx.lineTo(w * 0.55, h * 0.6);
  ctx.lineTo(w * 0.67, h * 0.46);
  ctx.lineTo(w * 0.86, h * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c6f24e';
  ctx.beginPath();
  ctx.arc(w * 0.7, h * 0.27, w * 0.075, 0, 7);
  ctx.fill();
}

interface Block {
  group: Group;
  home: Vector3;
  lift: number;
}

/** Laptop con una página a medio armar: el cursor 3D sigue al del visitante y levanta los bloques. */
export class BuilderScene extends Stage {
  private readonly model = new Group();
  private readonly screen: Group;
  private readonly blocks: Block[] = [];
  private readonly floating: Group[] = [];
  private readonly arrow: Mesh;
  private readonly aim = new Vector3(0.1, -0.35, 0);
  private readonly raycaster = new Raycaster();
  private readonly plane = new Plane();
  private readonly scratch = new Vector3();
  private readonly normal = new Vector3();
  private intro: number;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    this.renderer.shadowMap.enabled = true;
    this.intro = this.still ? 10 : 0;
    dressScene(this.scene);

    const laptop = buildLaptop(
      0x2a3b33,
      0x15211b,
      new MeshStandardMaterial({ color: 0x0a1a13, roughness: 0.7 }),
    );
    this.screen = laptop.screen;
    this.model.add(laptop.root);

    const dark = 0x23483a;
    const pale = '#b9d6b4';
    this.addBlock(
      tile(1.94, 0.46, dark, (ctx, _w, h) => {
        ctx.fillStyle = '#c6f24e';
        ctx.beginPath();
        ctx.arc(h * 0.5, h * 0.5, h * 0.2, 0, 7);
        ctx.fill();
        lines(ctx, h, h * 0.28, [430, 250], pale, 42);
      }),
      -0.42,
      0.62,
    );
    this.addBlock(
      tile(0.94, 0.94, dark, (ctx) => lines(ctx, 60, 84, [230, 230, 190, 120], pale, 58)),
      -0.92,
      -0.26,
    );
    this.addBlock(
      tile(0.88, 0.94, LIME, (ctx, w, h) => drawMark(ctx, w * 0.03, h * 0.06, w * 0.94, '#0a2118')),
      0.1,
      -0.26,
    );
    this.addBlock(
      tile(0.72, 0.86, dark, (ctx, w) => {
        picture(ctx, w, w * 0.8);
        lines(ctx, 44, 230, [186, 120], pale, 36);
      }),
      1.03,
      0.42,
    );
    this.addBlock(
      tile(0.72, 0.56, dark, (ctx) => {
        ctx.fillStyle = '#cfe9b4';
        [60, 100, 140].forEach((bar, i) => {
          ctx.beginPath();
          ctx.roundRect(50 + i * 62, 175 - bar, 40, bar, 8);
          ctx.fill();
        });
      }),
      1.03,
      -0.45,
    );

    const image = tile(0.72, 0.72, 0x1d3f32, picture);
    image.position.set(-1.45, 0.44, 1.75);
    image.rotation.y = 0.3;
    const dial = tile(0.66, 0.66, 0x2c5443);
    const ring = new Mesh(new TorusGeometry(0.19, 0.05, 14, 40), copper());
    ring.position.z = 0.09;
    dial.add(ring);
    dial.position.set(2.1, 0.5, 0.75);
    dial.rotation.y = 0.35;
    this.floating.push(image, dial);
    this.model.add(image, dial);

    const pointer = new Shape()
      .moveTo(0, 0)
      .lineTo(0.02, -0.6)
      .lineTo(0.17, -0.46)
      .lineTo(0.3, -0.72)
      .lineTo(0.42, -0.66)
      .lineTo(0.3, -0.4)
      .lineTo(0.48, -0.37)
      .closePath();
    this.arrow = new Mesh(
      new ExtrudeGeometry(pointer, {
        depth: 0.05,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.035,
        bevelSegments: 5,
      }),
      satin(0xffffff, 0.3),
    );
    this.arrow.scale.setScalar(0.78);
    this.screen.add(this.arrow);

    castShadows(this.model);
    this.yaw = this.still ? REST : REST - 0.7;
    const stand = pedestal(2.75, 0.62, 5);
    stand.position.y = -0.115;
    this.scene.add(this.model, stand);
    this.start();
  }

  private addBlock(group: Group, x: number, y: number): void {
    this.blocks.push({ group, home: new Vector3(x, y, 0.06), lift: 0 });
    this.screen.add(group);
  }

  protected override onResize(aspect: number): void {
    const distance = Math.max(9.6, 9.6 * (1.16 / aspect));
    this.camera.position.set(0, 0.27 * distance, 0.96 * distance);
    this.camera.lookAt(0, 0.84, 0);
  }

  protected override update(delta: number, time: number): void {
    this.intro += delta;
    if (!this.dragging) {
      this.yaw += this.yawVelocity;
      this.yawVelocity *= Math.exp(-4 * delta);
      this.yaw = MathUtils.damp(this.yaw, REST, 1.4, delta);
    }
    this.yaw = MathUtils.clamp(this.yaw, -1.25, 0.75);
    this.model.rotation.y = this.yaw + (this.pointerInside ? this.pointer.x * 0.07 : 0);

    this.follow(time);
    this.arrow.position.x = MathUtils.damp(this.arrow.position.x, this.aim.x, 9, delta);
    this.arrow.position.y = MathUtils.damp(this.arrow.position.y, this.aim.y, 9, delta);
    this.arrow.position.z = 0.42;

    this.blocks.forEach((block, i) => {
      const { x, y } = block.home;
      const near = Math.hypot(this.arrow.position.x - x, this.arrow.position.y - y) < 0.48;
      block.lift = MathUtils.damp(block.lift, near ? 1 : 0, 8, delta);
      // Al cargar, cada bloque cae en su hueco.
      const t = MathUtils.clamp((this.intro - 0.35 - i * 0.13) / 0.55, 0, 1);
      const drop = Math.pow(1 - t, 3);
      block.group.visible = t > 0;
      block.group.position.set(x, y + drop * 0.5, 0.06 + block.lift * 0.17 + drop * 1.5);
    });
    this.floating.forEach((group, i) => {
      group.position.y = (i ? 0.56 : 0.44) + (this.still ? 0 : Math.sin(time * 1.1 + i * 2) * 0.07);
      group.rotation.z = this.still ? 0 : Math.sin(time * 0.8 + i) * 0.05;
    });
    this.canvas.style.cursor = this.dragging ? 'grabbing' : 'grab';
  }

  /** Lleva el cursor al punto de la pantalla que hay bajo el puntero; sin puntero, pasea solo. */
  private follow(time: number): void {
    if (this.pointerInside && !this.dragging) {
      this.scene.updateMatrixWorld();
      this.screen.getWorldDirection(this.normal);
      this.plane.setFromNormalAndCoplanarPoint(
        this.normal,
        this.screen.getWorldPosition(this.scratch),
      );
      this.raycaster.setFromCamera(this.pointer, this.camera);
      if (this.raycaster.ray.intersectPlane(this.plane, this.scratch)) {
        this.screen.worldToLocal(this.scratch);
        this.aim.x = MathUtils.clamp(this.scratch.x, -SCREEN_W / 2, SCREEN_W / 2);
        this.aim.y = MathUtils.clamp(this.scratch.y, -SCREEN_H / 2, SCREEN_H / 2);
      }
    } else if (!this.still && !this.dragging) {
      this.aim.set(0.12 + Math.sin(time * 0.5) * 0.85, -0.12 + Math.sin(time * 0.83 + 1) * 0.42, 0);
    }
  }
}

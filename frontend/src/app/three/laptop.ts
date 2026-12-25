import {
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Scene,
} from 'three';
import { face, paint, roundedShape, slab } from './shapes';

export const SCREEN_W = 3.02;
export const SCREEN_H = 1.98;

export const clay = (color: number, roughness = 0.48) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0.06 });

export interface Laptop {
  root: Group;
  /** Origen en el centro de la pantalla; +z sale hacia quien mira. */
  screen: Group;
}

/** Laptop de arcilla: base, teclado, panel táctil y tapa abierta. */
export function buildLaptop(body: number, keys: number, screenMaterial: Material): Laptop {
  const root = new Group();
  const shell = clay(body);
  const keyMaterial = clay(keys, 0.6);

  const base = new Mesh(slab(roundedShape(3.5, 2.4, 0.24), 0.13, 0.045), shell);
  base.rotation.x = -Math.PI / 2;

  const well = new Mesh(
    slab(roundedShape(3.06, 1.12, 0.08), 0.012, 0.006),
    clay(new Color(keys).multiplyScalar(0.55).getHex(), 0.8),
  );
  well.rotation.x = -Math.PI / 2;
  well.position.set(0, 0.112, -0.42);

  const columns = 13;
  const rows = 4;
  const keyboard = new InstancedMesh(
    slab(roundedShape(0.186, 0.196, 0.04), 0.03, 0.012),
    keyMaterial,
    columns * rows,
  );
  const flat = new Matrix4().makeRotationX(-Math.PI / 2);
  for (let i = 0; i < columns * rows; i++) {
    const matrix = flat.clone();
    matrix.setPosition(
      ((i % columns) - (columns - 1) / 2) * 0.229,
      0.142,
      -0.82 + Math.floor(i / columns) * 0.264,
    );
    keyboard.setMatrixAt(i, matrix);
  }

  const pad = new Mesh(
    slab(roundedShape(1.06, 0.62, 0.07), 0.01, 0.006),
    clay(new Color(body).multiplyScalar(0.72).getHex()),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.112, 0.64);

  const lid = new Group();
  lid.position.set(0, 0.1, -1.18);
  lid.rotation.x = -0.24;
  const cover = new Mesh(slab(roundedShape(3.5, 2.42, 0.26), 0.11, 0.05), shell);
  cover.position.y = 1.24;
  const screen = new Group();
  screen.position.set(0, 1.26, 0.108);
  screen.add(
    new Mesh(face(roundedShape(SCREEN_W, SCREEN_H, 0.13), SCREEN_W, SCREEN_H), screenMaterial),
  );
  lid.add(cover, screen);

  root.add(base, well, keyboard, pad, lid);
  return { root, screen };
}

/** Bloque redondeado con una cara pintada opcional. */
export function tile(
  width: number,
  height: number,
  color: number,
  draw?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): Group {
  const group = new Group();
  const shape = roundedShape(width, height, Math.min(width, height) * 0.16);
  group.add(new Mesh(slab(shape, 0.06, 0.03), clay(color, 0.4)));
  if (draw) {
    const w = Math.round(width * 380);
    const h = Math.round(height * 380);
    const front = new Mesh(
      face(shape, width, height),
      new MeshBasicMaterial({
        map: paint(w, h, (ctx) => draw(ctx, w, h)),
        transparent: true,
        toneMapped: false,
      }),
    );
    front.position.z = 0.064;
    group.add(front);
  }
  return group;
}

/** Luces de estudio, sombra de contacto y sombras propias. */
export function dressScene(scene: Scene): void {
  scene.environmentIntensity = 0.42;
  const key = new DirectionalLight(0xffffff, 2.3);
  key.position.set(-3.2, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  const teal = new PointLight(0x2fc4f0, 40, 14);
  teal.position.set(4, 2.4, -1.5);
  const warm = new PointLight(0xff8a4c, 9, 9);
  warm.position.set(-3, 0.6, 3);
  scene.add(key, teal, warm);

  const contact = new Mesh(
    new PlaneGeometry(5.6, 4.8),
    new MeshBasicMaterial({
      map: paint(256, 256, (ctx) => {
        const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
        g.addColorStop(0, 'rgba(0,10,16,.8)');
        g.addColorStop(0.45, 'rgba(0,10,16,.42)');
        g.addColorStop(1, 'rgba(0,10,16,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -0.14;
  scene.add(contact);
}

export function castShadows(root: Group): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object.material instanceof MeshBasicMaterial) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
}

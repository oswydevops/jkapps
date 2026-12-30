import {
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  LatheGeometry,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Scene,
  Vector2,
} from 'three';
import { face, paint, roundedShape, slab } from './shapes';

export const SCREEN_W = 3.02;
export const SCREEN_H = 1.98;

/** Acabado satinado de los productos. */
export const satin = (color: number, roughness = 0.42, metalness = 0.25) =>
  new MeshStandardMaterial({ color, roughness, metalness });

export const LIME = 0x93d61c;
export const COPPER = 0xc07a3e;
export const copper = () => satin(COPPER, 0.28, 0.85);

export interface Laptop {
  root: Group;
  /** Origen en el centro de la pantalla; +z sale hacia quien mira. */
  screen: Group;
}

/** Laptop: base, teclado, panel táctil, bisagra de cobre y tapa abierta. */
export function buildLaptop(body: number, keys: number, screenMaterial: Material): Laptop {
  const root = new Group();
  const shell = satin(body);
  const keyMaterial = satin(keys, 0.6);

  const base = new Mesh(slab(roundedShape(3.5, 2.4, 0.24), 0.13, 0.045), shell);
  base.rotation.x = -Math.PI / 2;

  const well = new Mesh(
    slab(roundedShape(3.06, 1.12, 0.08), 0.012, 0.006),
    satin(new Color(keys).multiplyScalar(0.55).getHex(), 0.8),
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
    satin(new Color(body).multiplyScalar(0.72).getHex()),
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

  const hinge = new Mesh(new CylinderGeometry(0.075, 0.075, 2.3, 24), copper());
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.12, -1.16);

  root.add(base, well, keyboard, pad, hinge, lid);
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
  group.add(new Mesh(slab(shape, 0.06, 0.03), satin(color, 0.4)));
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

/** Luces de estudio: principal cálida, contraluz lima y relleno. */
export function dressScene(scene: Scene): void {
  scene.environmentIntensity = 0.42;
  const key = new DirectionalLight(0xfff6e0, 2.6);
  key.position.set(-3.2, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  const moss = new PointLight(0xb6ee6a, 70, 14);
  moss.position.set(4, 2.4, -1.5);
  const warm = new PointLight(0xffd9a0, 12, 10);
  warm.position.set(-3, 0.6, 3);
  scene.add(key, moss, warm);
}

/** Pedestal cilíndrico con canto redondeado y la sombra de lo que lleva encima; su tapa queda en y = 0. */
export function pedestal(radius: number, height: number, shadow = radius * 1.7): Group {
  const edge = 0.09;
  const profile = [new Vector2(0, 0), new Vector2(radius - edge, 0)];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    profile.push(new Vector2(radius - edge + Math.sin(a) * edge, Math.cos(a) * edge - edge));
  }
  profile.push(new Vector2(radius, -height));
  // De abajo arriba, para que las caras miren hacia fuera.
  const body = new Mesh(new LatheGeometry(profile.reverse(), 96), satin(0x24483a, 0.62, 0.1));
  body.receiveShadow = true;

  const contact = new Mesh(
    new PlaneGeometry(shadow, shadow * 0.86),
    new MeshBasicMaterial({
      map: paint(256, 256, (ctx) => {
        const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
        g.addColorStop(0, 'rgba(1,10,6,.85)');
        g.addColorStop(0.45, 'rgba(1,10,6,.45)');
        g.addColorStop(1, 'rgba(1,10,6,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.004;

  const group = new Group();
  group.add(body, contact);
  return group;
}

export function castShadows(root: Group): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object.material instanceof MeshBasicMaterial) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
}

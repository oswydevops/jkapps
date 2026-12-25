import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Float32BufferAttribute,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

export function roundedShape(width: number, height: number, radius: number): Shape {
  const x = width / 2;
  const y = height / 2;
  return new Shape()
    .moveTo(-x + radius, -y)
    .lineTo(x - radius, -y)
    .absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false)
    .lineTo(x, y - radius)
    .absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false)
    .lineTo(-x + radius, y)
    .absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false)
    .lineTo(-x, -y + radius)
    .absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
}

export function slab(shape: Shape, depth: number, bevel: number): BufferGeometry {
  return new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 20,
  }).translate(0, 0, -depth / 2);
}

/** Cara plana con las coordenadas de textura ajustadas a 0-1. */
export function face(shape: Shape, width: number, height: number): BufferGeometry {
  const geometry = new ShapeGeometry(shape, 20);
  const position = geometry.getAttribute('position');
  const uv: number[] = [];
  for (let i = 0; i < position.count; i++) {
    uv.push(position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  return geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

/** Filete luminoso que recorre el contorno. */
export function outline(shape: Shape, thickness: number): BufferGeometry {
  const points = shape.getSpacedPoints(140).map((p) => new Vector3(p.x, p.y, 0));
  points.pop();
  return new TubeGeometry(new CatmullRomCurve3(points, true), 220, thickness, 6, true);
}

export function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const FONT = 'Barlow, system-ui, sans-serif';

/** El lienzo 2D no espera a las fuentes web: hay que cargarlas antes de dibujar. */
export const fontsReady = () =>
  Promise.all([500, 600].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`)));

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/** Monograma JK, el mismo trazo que favicon.svg (32 × 32). */
export function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  accent = color,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M13 8v11.5a4 4 0 0 1-7 2.6M18.5 8v16'));
  ctx.strokeStyle = accent;
  ctx.stroke(new Path2D('M26 8l-7.5 8.4L26 24'));
  ctx.restore();
}

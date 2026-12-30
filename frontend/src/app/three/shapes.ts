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

export const FONT = '"Figtree Variable", system-ui, sans-serif';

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

/** Monograma JK, el mismo dibujo que favicon.svg (222 × 222) sin el fondo. */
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
  ctx.scale(size / 222, size / 222);
  ctx.translate(-37.25, -10.75);
  ctx.fillStyle = accent;
  ctx.fill(
    new Path2D(
      'M146.5 112.5 162 97c5.5-5.5 6.5-11.5 11.5-17.5H197v7C186 101 172 115.500 146.500 139.500zM199 69h15.500v16H199zM219 55h16.500v17H219zM216 86h13.500v13H216zM100 121C76 133 61 148 61 165c0 15 17 23.500 43 23.500 32 0 61-13 79-31-25 14.500-51 23-74 23-25 0-37.500-8.500-37.500-23.500 0-11 8.500-24 28.500-36z',
    ),
  );
  ctx.fillStyle = color;
  ctx.fill(
    new Path2D(
      'M117 79h21.500v54c0 20.500-11.500 35-29.500 35H86.500l5-19.500H103c9 0 14-5.500 14-15.500zM177.500 119 231.500 172h-32L162 134.500z',
    ),
  );
  ctx.globalAlpha = 0.3;
  ctx.fill(new Path2D('M147 79h12v13.500l-12 10z'));
  ctx.restore();
}

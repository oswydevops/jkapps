import type { Lang } from '../core/i18n';
import { FONT, paint } from './shapes';

const W = 620;
const H = 1290;

type Ctx = CanvasRenderingContext2D;

/** Textos de las pantallas: español → [inglés, francés]. */
const WORDS: Record<string, [string, string]> = {
  'Bienvenido de nuevo': ['Welcome back', 'Bon retour'],
  'Tu taller': ['Your shop', 'Votre atelier'],
  'Ingresos del mes': ['Revenue this month', 'Revenus du mois'],
  'Por cobrar $1 960': ['Outstanding $1 960', 'À recevoir $1 960'],
  'Flujo de trabajo': ['Workflow', 'Flux de travail'],
  Presupuestos: ['Estimates', 'Soumissions'],
  Presupuesto: ['Estimate', 'Soumission'],
  'En taller': ['In shop', 'En atelier'],
  'Por facturar': ['To invoice', 'À facturer'],
  Recientes: ['Recent', 'Récents'],
  'Cambio de frenos': ['Brake replacement', 'Changement de freins'],
  'Revisión general': ['General inspection', 'Inspection générale'],
  'Cambio de aceite': ['Oil change', 'Vidange d’huile'],
  Factura: ['Invoice', 'Facture'],
  'Panel operativo': ['Operations dashboard', 'Tableau de bord'],
  'Cada viaje bajo control': ['Every trip under control', 'Chaque trajet sous contrôle'],
  Camiones: ['Trucks', 'Camions'],
  '12 registrados': ['12 registered', '12 enregistrés'],
  'En ruta 6': ['En route 6', 'En route 6'],
  'Libres 4': ['Free 4', 'Libres 4'],
  'Taller 2': ['In shop 2', 'Atelier 2'],
  Viajes: ['Trips', 'Trajets'],
  Pendientes: ['Pending', 'En attente'],
  Asignados: ['Assigned', 'Attribués'],
  'En curso': ['In progress', 'En cours'],
  Completados: ['Completed', 'Terminés'],
  'Crear viaje': ['Create trip', 'Créer un trajet'],
};
let lang: Lang = 'es';
const translate = (value: string) =>
  lang === 'es' ? value : (WORDS[value]?.[lang === 'en' ? 0 : 1] ?? value);

function box(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(
  ctx: Ctx,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  weight = 500,
): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.fillText(translate(value), x, y);
}

function base(ctx: Ctx, background: string): void {
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);
  text(ctx, '9:41', 60, 66, 27, '#fff', 600);
  box(ctx, W / 2 - 88, 32, 176, 50, 25, '#000');
  box(ctx, W / 2 - 100, H - 24, 200, 8, 4, 'rgba(255,255,255,.6)');
}

/** Recreación de la pantalla de inicio de Facturo con sus colores y textos. */
function facturo(ctx: Ctx, icon: HTMLImageElement | null): void {
  base(ctx, '#131321');
  text(ctx, 'Bienvenido de nuevo', 40, 158, 26, '#A09FB8');
  text(ctx, 'Tu taller', 40, 206, 44, '#fff', 600);
  if (icon) ctx.drawImage(icon, W - 128, 130, 88, 88);

  const g = ctx.createLinearGradient(40, 250, 580, 540);
  g.addColorStop(0, '#B4FAEE');
  g.addColorStop(0.5, '#46F0D2');
  g.addColorStop(1, '#2FD9BC');
  box(ctx, 40, 256, 540, 270, 44, g);
  text(ctx, 'Ingresos del mes', 76, 314, 26, 'rgba(19,19,33,.75)');
  text(ctx, 'CAD', 490, 314, 26, '#131321', 600);
  text(ctx, '$12 480', 76, 430, 80, '#131321', 600);
  text(ctx, 'Por cobrar $1 960', 76, 484, 26, 'rgba(19,19,33,.75)');

  text(ctx, 'Flujo de trabajo', 40, 596, 30, '#fff', 600);
  [
    ['Presupuestos', '4', '#24233A', '#fff', '#A09FB8'],
    ['En taller', '6', '#24233A', '#fff', '#A09FB8'],
    ['Por facturar', '2', '#FBE2B4', '#131321', '#131321'],
  ].forEach(([label, value, fill, ink, soft], i) => {
    const x = 40 + i * 184;
    box(ctx, x, 624, 172, 160, 30, fill);
    text(ctx, value, x + 24, 700, 56, ink, 600);
    text(ctx, label, x + 24, 752, 21, soft);
  });

  text(ctx, 'Recientes', 40, 854, 30, '#fff', 600);
  [
    ['Cambio de frenos', 'En taller', '$640'],
    ['Revisión general', 'Presupuesto', '$180'],
    ['Cambio de aceite', 'Factura', '$95'],
  ].forEach(([title, state, amount], i) => {
    const y = 882 + i * 106;
    box(ctx, 40, y, 540, 94, 26, '#24233A');
    box(ctx, 60, y + 22, 50, 50, 16, '#3A3955');
    box(ctx, 76, y + 38, 18, 18, 6, '#46F0D2');
    text(ctx, title, 130, y + 42, 26, '#fff', 600);
    text(ctx, state, 130, y + 73, 21, '#A09FB8');
    ctx.textAlign = 'right';
    text(ctx, amount, 556, y + 56, 27, '#fff', 600);
    ctx.textAlign = 'left';
  });
}

/** Recreación del panel operativo de Fleetora. */
function fleetora(ctx: Ctx): void {
  base(ctx, '#141416');
  text(ctx, 'Panel operativo', 40, 176, 46, '#F5F5F6', 600);
  text(ctx, 'Cada viaje bajo control', 40, 216, 25, '#A9A9B2');

  box(ctx, 40, 252, 540, 196, 28, '#1E1E21');
  text(ctx, 'Camiones', 68, 304, 29, '#F5F5F6', 600);
  text(ctx, '12 registrados', 390, 304, 24, '#A9A9B2');
  let x = 68;
  [
    [230, '#6FDC9A'],
    [150, '#8DB8FF'],
    [96, '#FFC861'],
  ].forEach(([w, color]) => {
    box(ctx, x, 334, w as number, 16, 6, color as string);
    x += (w as number) + 4;
  });
  [
    ['En ruta 6', '#6FDC9A', 68],
    ['Libres 4', '#8DB8FF', 238],
    ['Taller 2', '#FFC861', 398],
  ].forEach(([label, color, left]) => {
    box(ctx, left as number, 390, 16, 16, 8, color as string);
    text(ctx, label as string, (left as number) + 26, 407, 23, '#F5F5F6');
  });

  // Mapa con una ruta en curso.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(40, 468, 540, 330, 28);
  ctx.clip();
  ctx.fillStyle = '#1b2330';
  ctx.fillRect(40, 468, 540, 330);
  ctx.strokeStyle = '#2b3649';
  ctx.lineWidth = 12;
  for (let i = -3; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 88, 468);
    ctx.lineTo(180 + i * 88, 798);
    ctx.moveTo(40, 440 + i * 74);
    ctx.lineTo(580, 380 + i * 74);
    ctx.stroke();
  }
  ctx.strokeStyle = '#FF6A2B';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 730);
  ctx.bezierCurveTo(240, 700, 220, 580, 350, 600);
  ctx.bezierCurveTo(430, 612, 430, 530, 510, 530);
  ctx.stroke();
  box(ctx, 92, 712, 36, 36, 18, '#fff');
  box(ctx, 322, 572, 56, 56, 28, '#FF6A2B');
  box(ctx, 340, 590, 20, 20, 10, '#fff');
  ctx.restore();

  box(ctx, 40, 818, 540, 206, 28, '#1E1E21');
  text(ctx, 'Viajes', 68, 870, 29, '#F5F5F6', 600);
  [
    ['3', 'Pendientes', 68, 928],
    ['5', 'Asignados', 330, 928],
    ['6', 'En curso', 68, 992],
    ['18', 'Completados', 330, 992],
  ].forEach(([n, label, left, y]) => {
    text(ctx, n as string, left as number, y as number, 44, '#FF6A2B', 600);
    text(ctx, label as string, (left as number) + 62, (y as number) - 4, 24, '#A9A9B2');
  });
  const g = ctx.createLinearGradient(40, 0, 580, 0);
  g.addColorStop(0, '#FF8A3D');
  g.addColorStop(1, '#FF5A1F');
  box(ctx, 40, 1052, 540, 92, 28, g);
  ctx.textAlign = 'center';
  text(ctx, 'Crear viaje', 310, 1110, 31, '#1A0E08', 600);
  ctx.textAlign = 'left';
}

export type ScreenId = 'facturo' | 'fleetora';

export function screenTexture(id: ScreenId, icon: HTMLImageElement | null, language: Lang) {
  lang = language;
  return paint(W, H, (ctx) => (id === 'facturo' ? facturo(ctx, icon) : fleetora(ctx)));
}

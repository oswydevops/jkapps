import { Component } from '@angular/core';

/** Fondo de escaparate detrás de un producto: resplandor, sombra de hojas y un anillo que se dibuja. */
@Component({
  selector: 'app-halo',
  host: { 'aria-hidden': 'true' },
  template: `
    <i class="glow"></i>
    <svg class="leaves" viewBox="0 0 200 300">
      @for (leaf of leaves; track $index) {
        <path d="M0 0C12-16 36-18 52 0 36 14 12 14 0 0Z" [attr.transform]="leaf" />
      }
    </svg>
    <svg class="orbit" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="98" pathLength="1" />
      <circle class="inner" cx="104" cy="98" r="90" pathLength="1" />
    </svg>
  `,
  styles: `
    :host {
      position: absolute;
      z-index: -1;
      inset: 0;
      display: grid;
      place-items: center;
      pointer-events: none;
    }
    :host > * {
      grid-area: 1 / 1;
    }
    .glow {
      width: min(120%, 900px);
      aspect-ratio: 1;
      background: radial-gradient(
        closest-side,
        rgb(128 172 104 / 0.72),
        rgb(74 120 78 / 0.34) 48%,
        transparent
      );
    }
    .orbit {
      width: min(86%, var(--ring, 560px));
      fill: none;
      stroke: #e2f3a0;
      stroke-width: 0.8;
      filter: drop-shadow(0 0 6px rgb(198 242 78 / 0.8));
      mask: linear-gradient(115deg, #000 35%, rgb(0 0 0 / 0.25) 62%, #000);
    }
    circle {
      stroke-dasharray: 1;
      transform-origin: center;
      rotate: 120deg;
      animation: draw 1.6s 0.15s var(--ease) both;
    }
    .inner {
      stroke-width: 0.3;
      opacity: 0.6;
      animation-delay: 0.4s;
    }
    .leaves {
      justify-self: end;
      height: 100%;
      margin-right: -4%;
      fill: #cfe6a4;
      opacity: 0.4;
      filter: blur(9px);
      mask: radial-gradient(closest-side, #000 45%, transparent);
      transform-origin: 100% 50%;
      animation: sway 9s ease-in-out infinite alternate;
    }
    @keyframes draw {
      from {
        stroke-dashoffset: 1;
      }
    }
    @keyframes sway {
      to {
        transform: rotate(-4deg) translateY(8px);
      }
    }
  `,
})
export class Halo {
  protected readonly leaves = Array.from({ length: 26 }, (_, i) => {
    // Reparto fijo pero irregular, más tupido hacia el borde.
    const x = 70 + ((i * 47) % 120);
    const y = 8 + i * 11;
    const turn = ((i * 53) % 90) - 50;
    return `translate(${x} ${y}) rotate(${turn}) scale(${0.55 + ((i * 29) % 50) / 100})`;
  });
}

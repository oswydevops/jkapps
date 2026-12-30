import { Component } from '@angular/core';

/** Logotipo con isotipo, sin el lema: a la altura del menú no se podría leer (logo.svg lo lleva). */
@Component({
  selector: 'app-logo',
  template: `<img src="logo-compacto.svg" alt="" width="213" height="46" fetchpriority="high" />`,
  styles: `
    :host,
    img {
      display: block;
    }
    img {
      width: auto;
      height: 46px;
      object-fit: contain;
      object-position: 0 50%;
    }
    @media (max-width: 480px) {
      img {
        height: clamp(29px, 9vw, 38px);
      }
    }
  `,
})
export class Logo {}

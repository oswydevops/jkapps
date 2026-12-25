import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18n } from './core/i18n';
import { SiteFooter } from './ui/site-footer';
import { SiteHeader } from './ui/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  template: `
    <a class="skip" href="#contenido" (click)="skip($event, main)">{{ t().shell.skip }}</a>
    <div class="window">
      <app-site-header />
      <main id="contenido" tabindex="-1" #main><router-outlet /></main>
      <app-site-footer />
    </div>
  `,
  styles: `
    /* Toda la web vive dentro de la ventana del editor */
    .window {
      margin: var(--edge);
      border: 1px solid var(--line-strong);
      border-radius: 22px;
      background: linear-gradient(200deg, rgb(12 82 108 / 0.3), rgb(2 24 36 / 0.62) 45%);
      box-shadow: 0 40px 90px -30px rgb(0 0 0 / 0.6);
    }
    main {
      min-height: 70dvh;
      outline: none;
      view-transition-name: lienzo;
    }
    .skip {
      position: fixed;
      z-index: 60;
      top: 12px;
      left: 12px;
      padding: 12px 18px;
      border-radius: 10px;
      background: var(--orange);
      transform: translateY(-200%);
    }
    .skip:focus {
      transform: none;
    }
  `,
})
export class App {
  protected readonly t = inject(I18n).t;

  protected skip(event: Event, main: HTMLElement): void {
    // Con <base href="/"> un ancla normal llevaría a la portada.
    event.preventDefault();
    main.focus();
  }
}

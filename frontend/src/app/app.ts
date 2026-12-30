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
    <app-site-header />
    <main id="contenido" tabindex="-1" #main><router-outlet /></main>
    <app-site-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    main {
      flex: 1;
      outline: none;
    }
    .skip {
      position: fixed;
      z-index: 60;
      top: 12px;
      left: 12px;
      padding: 12px 18px;
      border-radius: 999px;
      background: var(--lime);
      color: var(--ink);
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

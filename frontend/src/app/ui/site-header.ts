import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { I18n } from '../core/i18n';
import { WHATSAPP } from '../core/site.config';
import { Icon } from './icon';
import { LanguageSelect } from './language-select';
import { Logo } from './logo';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon, LanguageSelect],
  host: { '(keydown.escape)': 'open.set(false)' },
  template: `
    <header>
      <a routerLink="/" class="logo" [attr.aria-label]="t().shell.homeLink"><app-logo /></a>
      <nav id="menu" [attr.aria-label]="t().shell.mainNav" [class.open]="open()">
        <div class="tabs">
          @for (item of links(); track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              ariaCurrentWhenActive="page"
              [routerLinkActiveOptions]="{ exact: item.path === '/' }"
              ><span>{{ item.label }}</span></a
            >
          }
        </div>
        <a [href]="whatsapp" target="_blank" rel="noopener" class="btn"
          ><app-icon name="whatsapp" />{{ t().shell.quote }}</a
        >
      </nav>
      <app-language-select />
      <button
        type="button"
        class="toggle"
        aria-controls="menu"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="open() ? t().shell.closeMenu : t().shell.openMenu"
        (click)="open.set(!open())"
      >
        <app-icon [name]="open() ? 'close' : 'menu'" />
      </button>
    </header>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      z-index: 50;
      top: calc(var(--edge) + 1px);
      view-transition-name: cabecera;
    }
    header {
      display: grid;
      grid-template-columns: 1fr auto auto;
      gap: 14px;
      align-items: center;
      height: var(--header);
      padding-inline: clamp(16px, 2vw, 32px);
      border-bottom: 1px solid var(--line);
      border-radius: 21px 21px 0 0;
      background: #042838;
      /* Cubre el pixel del borde de la ventana, por donde asomaba el contenido al desplazarse. */
      box-shadow: 0 -1px 0 1px #042838;
    }
    .logo {
      justify-self: start;
    }
    nav {
      display: contents;
    }
    .tabs {
      position: absolute;
      left: 50%;
      translate: -50%;
      display: flex;
      gap: 4px;
      padding: 4px;
      border: 1px solid var(--line);
      border-radius: 13px;
      background: rgb(2 24 36 / 0.5);
    }
    .tabs a {
      position: relative;
      display: flex;
      align-items: center;
      min-height: 44px;
      padding: 0 20px;
      font-size: 1.06rem;
      font-weight: 500;
      color: var(--soft);
      transition: color 0.2s;
    }
    .tabs a:hover {
      color: #fff;
    }
    .tabs span {
      position: relative;
      z-index: 1;
    }
    /* La pestaña activa se desliza a la siguiente durante el cambio de vista */
    .tabs .active::before {
      content: '';
      position: absolute;
      inset: 0;
      border: 1px solid var(--line-strong);
      border-radius: 9px;
      background: var(--raised);
      view-transition-name: pestana;
    }
    /* Con nombre propio, las etiquetas quedan por encima de la pestaña mientras se desliza */
    .tabs a:nth-child(1) span {
      view-transition-name: etiqueta-1;
    }
    .tabs a:nth-child(2) span {
      view-transition-name: etiqueta-2;
    }
    .tabs a:nth-child(3) span {
      view-transition-name: etiqueta-3;
    }
    .btn {
      grid-column: 3;
      grid-row: 1;
      min-height: 46px;
      padding: 0 20px;
      font-size: 1.06rem;
    }
    app-language-select {
      grid-column: 2;
      grid-row: 1;
    }
    .toggle {
      grid-column: 3;
      --icon: 28px;
      display: none;
      place-items: center;
      width: 48px;
      height: 48px;
      margin-right: -8px;
      border: 0;
      background: none;
    }
    @media (max-width: 1100px) {
      .toggle {
        display: grid;
      }
      nav {
        position: absolute;
        inset: calc(100% + 1px) 0 auto;
        display: grid;
        gap: 22px;
        padding: 14px 16px 26px;
        border-bottom: 1px solid var(--line-strong);
        border-radius: 0 0 20px 20px;
        background: #04293a;
        box-shadow: 0 30px 50px rgb(0 0 0 / 0.5);
        visibility: hidden;
        opacity: 0;
        transform: translateY(-14px);
        transition:
          opacity 0.2s,
          transform 0.3s var(--ease),
          visibility 0.2s;
      }
      nav.open {
        visibility: visible;
        opacity: 1;
        transform: none;
      }
      .tabs {
        position: static;
        translate: none;
        display: grid;
      }
      .tabs a {
        min-height: 56px;
        font-size: 1.25rem;
      }
      .btn {
        grid-area: auto;
        min-height: 54px;
      }
    }
  `,
})
export class SiteHeader {
  protected readonly t = inject(I18n).t;
  protected readonly links = computed(() => [
    { path: '/', label: this.t().shell.home },
    { path: '/servicios', label: this.t().shell.services },
    { path: '/apps', label: this.t().shell.apps },
  ]);
  protected readonly whatsapp = WHATSAPP;
  protected readonly open = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }
}

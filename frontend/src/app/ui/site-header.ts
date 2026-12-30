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
              ><span>
                @if (item.path === '/') {
                  <app-icon name="home" />
                }
                {{ item.label }}</span
              ></a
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
      top: 0;
      view-transition-name: cabecera;
    }
    header {
      position: relative;
      display: grid;
      grid-template: var(--header) / 1fr auto auto;
      gap: 0 12px;
      align-items: center;
      max-width: 1360px;
      margin-inline: auto;
      padding-inline: var(--gutter);
    }
    :host::before {
      content: '';
      position: absolute;
      inset: 0 0 -18px;
      background: linear-gradient(var(--night) 62%, transparent);
      pointer-events: none;
    }
    .logo {
      justify-self: start;
    }
    nav {
      display: contents;
    }
    .tabs {
      position: absolute;
      bottom: calc((var(--header) - 54px) / 2);
      left: 50%;
      translate: -50%;
      display: flex;
      gap: 2px;
      padding: 5px;
      border-radius: 999px;
      background: var(--paper);
      box-shadow: 0 14px 34px -14px rgb(0 0 0 / 0.7);
    }
    .tabs a {
      position: relative;
      display: flex;
      align-items: center;
      min-height: 44px;
      padding: 0 22px;
      border-radius: 999px;
      color: var(--ink);
      font-size: 1rem;
      font-weight: 500;
      transition:
        color 0.2s,
        background-color 0.2s;
    }
    .tabs a:not(.active):hover {
      background: rgb(11 42 30 / 0.09);
    }
    .tabs .active {
      color: #fff;
    }
    .tabs span {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }
    .tabs app-icon {
      --icon: 19px;
    }
    /* La pestaña activa se desliza a la siguiente durante el cambio de vista */
    .tabs .active::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 999px;
      background: var(--ink);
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
    app-language-select {
      grid-area: 1 / 2;
    }
    .btn {
      grid-area: 1 / 3;
      min-height: 46px;
      padding: 0 20px;
      font-size: 0.9rem;
    }
    .toggle {
      --icon: 28px;
      display: none;
      place-items: center;
      width: 48px;
      height: 48px;
      margin-right: -8px;
      border: 0;
      background: none;
    }
    @media (max-width: 1220px) {
      .toggle {
        grid-area: 1 / 3;
        display: grid;
      }
      nav {
        position: absolute;
        inset: calc(100% - 4px) var(--gutter) auto;
        display: grid;
        gap: 14px;
        padding: 12px;
        border-radius: 28px;
        background: var(--paper);
        box-shadow: 0 30px 60px rgb(0 0 0 / 0.6);
        visibility: hidden;
        opacity: 0;
        transform: translateY(-12px) scale(0.98);
        transform-origin: 90% 0;
        transition:
          opacity 0.2s,
          transform 0.35s var(--ease),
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
        padding: 0;
        box-shadow: none;
      }
      .tabs a {
        min-height: 56px;
        font-size: 1.15rem;
      }
      .btn {
        grid-area: auto;
        min-height: 56px;
        font-size: 1rem;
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

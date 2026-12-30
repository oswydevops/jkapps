import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { DownloadButton } from '../ui/download-button';
import { Halo } from '../ui/halo';
import { LoadError } from '../ui/load-error';
import { Scene3d, screenOf } from '../ui/scene-3d';
import { SoonNotice } from '../ui/soon-notice';
import { SwapIcon } from '../ui/swap-icon';

@Component({
  selector: 'app-apps',
  imports: [RouterLink, Halo, DownloadButton, SwapIcon, LoadError, Scene3d, SoonNotice],
  template: `
    <header class="wrap page-head">
      <h1>
        {{ t().apps.title[0] }} <span class="script">{{ t().apps.title[1] }}</span>
      </h1>
      <p class="lead">{{ t().apps.lead }}</p>
    </header>

    <section
      class="wrap list"
      [attr.aria-label]="t().shell.apps"
      [attr.aria-busy]="api.appsResource.isLoading()"
    >
      @if (api.appsResource.error()) {
        <app-load-error what="apps" [resource]="api.appsResource" />
      }
      @for (app of available(); track app.slug) {
        <article class="card main rise">
          <div class="copy">
            <img
              [src]="app.icon"
              alt=""
              width="104"
              height="104"
              [style.view-transition-name]="'icon-' + app.slug"
            />
            <h2>
              <a [routerLink]="['/apps', app.slug]">{{ app.name }}</a>
            </h2>
            @if (app.beta) {
              <p class="pill">{{ t().apps.beta }}</p>
            }
            <p class="tag">{{ app.tagline }}</p>
            <p class="soft">{{ app.description }}</p>
            <div class="downloads">
              @for (platform of app.platforms; track platform.id) {
                <app-download-button [platform]="platform" [appName]="app.name" />
              }
            </div>
            <a [routerLink]="['/apps', app.slug]" class="link"
              >{{ t().apps.more(app.name) }} <app-swap-icon
            /></a>
          </div>
          @if (screenOf(app.slug); as screen) {
            <div class="phone" [style.view-transition-name]="'telefono-' + app.slug">
              <app-halo />
              <app-scene-3d [scene]="screen" [label]="t().apps.phone(app.name)" />
            </div>
          }
        </article>
      }
      @for (app of soon(); track app.slug) {
        <article class="card next">
          <img
            [src]="app.icon"
            alt=""
            width="104"
            height="104"
            [style.view-transition-name]="'icon-' + app.slug"
          />
          <div>
            <h2>
              <a [routerLink]="['/apps', app.slug]">{{ app.name }}</a>
            </h2>
            <p class="tag">{{ app.tagline }}</p>
            <p class="soft">{{ app.description }}</p>
          </div>
          <app-soon-notice [name]="app.name" />
        </article>
      }
    </section>
  `,
  styles: `
    .page-head {
      padding-bottom: 40px;
    }
    .list {
      display: grid;
      gap: 20px;
      min-height: 600px;
      align-content: start;
      padding-bottom: 72px;
    }
    .main {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      align-items: center;
      overflow: hidden;
    }
    @media (min-width: 821px) {
      .main:nth-of-type(even) .phone {
        order: -1;
      }
      .main:nth-of-type(even) .copy {
        padding-inline: 24px clamp(26px, 4vw, 56px);
      }
    }
    .copy {
      padding: clamp(26px, 4vw, 56px);
      padding-right: 0;
    }
    img {
      border-radius: 24px;
    }
    h2 {
      font-size: clamp(2.4rem, 4vw, 3.6rem);
    }
    .main h2 {
      margin-top: 24px;
    }
    .pill {
      margin: 14px 0 10px;
    }
    h2 a {
      transition: color 0.2s;
    }
    h2 a:hover {
      color: var(--lime);
    }
    .tag {
      margin: 6px 0 14px;
      font-size: 1.25rem;
      font-weight: 500;
    }
    .soft {
      max-width: 46ch;
      color: var(--soft);
    }
    .downloads {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin: 30px 0 18px;
    }
    .phone {
      --ring: 430px;
      position: relative;
      z-index: 0;
      height: 620px;
    }
    .next {
      display: grid;
      grid-template-columns: 104px 1fr minmax(300px, 430px);
      align-items: center;
      gap: 32px;
      padding: clamp(24px, 3vw, 40px);
    }
    @media (max-width: 1080px) {
      .next {
        grid-template-columns: 104px 1fr;
      }
      app-soon-notice {
        grid-column: 1 / -1;
      }
    }
    @media (max-width: 820px) {
      .main {
        grid-template-columns: 1fr;
      }
      .copy {
        padding-right: clamp(26px, 4vw, 56px);
      }
      .phone {
        height: 480px;
      }
      .downloads > * {
        flex: 1 1 210px;
      }
    }
    @media (max-width: 560px) {
      .next {
        grid-template-columns: 1fr;
        gap: 20px;
      }
    }
  `,
})
export class Apps {
  protected readonly api = inject(Api);
  protected readonly t = inject(I18n).t;
  protected readonly screenOf = screenOf;
  protected readonly available = computed(() =>
    this.api.apps().filter((app) => app.status === 'available'),
  );
  protected readonly soon = computed(() => this.api.apps().filter((app) => app.status === 'soon'));
}

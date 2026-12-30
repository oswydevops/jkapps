import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { PLATFORM_NAMES } from '../core/models';
import { DownloadButton } from '../ui/download-button';
import { Halo } from '../ui/halo';
import { LoadError } from '../ui/load-error';
import { Scene3d, screenOf } from '../ui/scene-3d';
import { SoonNotice } from '../ui/soon-notice';

@Component({
  selector: 'app-detail',
  imports: [RouterLink, Halo, DownloadButton, LoadError, Scene3d, SoonNotice],
  template: `
    @if (app(); as app) {
      <header class="wrap head">
        <div>
          <a routerLink="/apps" class="link">{{ t().apps.all }}</a>
          <img
            [src]="app.icon"
            alt=""
            width="128"
            height="128"
            [style.view-transition-name]="'icon-' + app.slug"
          />
          <h1>{{ app.name }}</h1>
          @if (app.beta) {
            <p class="pill">{{ t().apps.beta }}</p>
          }
          <p class="lead">{{ app.description }}</p>
          @if (app.status === 'soon') {
            <app-soon-notice [name]="app.name" />
          } @else {
            <div class="downloads">
              @for (platform of app.platforms; track platform.id) {
                <app-download-button [platform]="platform" [appName]="app.name" />
              }
            </div>
          }
        </div>
        @if (screen(); as screen) {
          <div class="phone" [style.view-transition-name]="'telefono-' + app.slug">
            <app-halo />
            <app-scene-3d [scene]="screen" [label]="t().apps.phone(app.name)" />
          </div>
        }
      </header>

      <section class="wrap body">
        <ul class="card features">
          @for (feature of app.features; track feature.title) {
            <li>
              <h2>{{ feature.title }}</h2>
              <p class="muted">{{ feature.text }}</p>
            </li>
          }
        </ul>
        <aside class="card" [attr.aria-label]="t().apps.specs">
          <dl>
            @if (app.status === 'available') {
              <div>
                <dt>{{ t().apps.version }}</dt>
                <dd>{{ app.version }}</dd>
              </div>
            }
            <div>
              <dt>{{ t().apps.category }}</dt>
              <dd>{{ app.category }}</dd>
            </div>
            <div>
              <dt>{{ t().apps.languages }}</dt>
              <dd>{{ app.languages.join(', ') }}</dd>
            </div>
            @for (platform of app.platforms; track platform.id) {
              <div>
                <dt>{{ names[platform.id] }}</dt>
                <dd>
                  @if (platform.available) {
                    {{ platform.requirement }}
                    @if (platform.sizeBytes) {
                      <br />{{ megabytes(platform.sizeBytes) }}
                    }
                  } @else {
                    {{ app.status === 'soon' ? t().apps.soon : t().apps.unavailable }}
                  }
                </dd>
              </div>
            }
          </dl>
        </aside>
        @if (app.availability) {
          <div class="install card">
            <h2>{{ t().apps.where }}</h2>
            <p>{{ app.availability }}</p>
          </div>
        }
        @for (platform of notes(); track platform.id) {
          <div class="install card">
            <h2>{{ t().apps.install(names[platform.id]) }}</h2>
            <p>{{ platform.note }}</p>
          </div>
        }
      </section>
    } @else if (api.appsResource.error()) {
      <div class="wrap page-head">
        <app-load-error what="apps" [resource]="api.appsResource" />
      </div>
    } @else if (!api.appsResource.isLoading()) {
      <header class="wrap page-head">
        <h1>{{ t().apps.missing }}</h1>
        <p class="lead">{{ t().apps.missingText }}</p>
        <a routerLink="/apps" class="btn back">{{ t().home.seeApps }}</a>
      </header>
    }
  `,
  styles: `
    .head {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      align-items: center;
      gap: 24px;
      padding-block: 32px 44px;
    }
    img {
      margin: 18px 0 26px;
      border-radius: 28px;
    }
    .pill {
      margin-top: 18px;
    }
    .downloads {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-top: 34px;
    }
    app-soon-notice {
      max-width: 500px;
      margin-top: 32px;
    }
    .phone {
      --ring: 470px;
      position: relative;
      z-index: 0;
      height: 640px;
    }
    .body {
      display: grid;
      grid-template-columns: 1fr 370px;
      gap: 20px;
      padding-bottom: 72px;
    }
    h2 {
      font-size: 1.4rem;
      line-height: 1.25;
    }
    .features {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 34px 40px;
      padding: 38px;
    }
    .features p {
      margin-top: 8px;
    }
    aside {
      padding: 10px 28px;
    }
    dl > div {
      display: grid;
      grid-template-columns: 96px 1fr;
      gap: 16px;
      padding-block: 17px;
    }
    dl > div + div {
      border-top: 1px solid var(--line);
    }
    dt {
      color: var(--muted);
    }
    .install {
      grid-column: 1 / -1;
      padding: 28px 38px;
    }
    .install p {
      margin-top: 8px;
      max-width: 75ch;
      color: var(--soft);
    }
    .back {
      margin-top: 32px;
    }
    @media (max-width: 1000px) {
      .body {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 760px) {
      .head,
      .features {
        grid-template-columns: 1fr;
      }
      .features,
      .install {
        padding: 26px 22px;
      }
      .phone {
        height: 480px;
      }
      .downloads > * {
        flex: 1 1 210px;
      }
    }
  `,
})
export class AppDetail {
  readonly slug = input.required<string>();

  protected readonly api = inject(Api);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly names = PLATFORM_NAMES;
  protected readonly app = computed(() => this.api.apps().find((app) => app.slug === this.slug()));
  protected readonly notes = computed(
    () => this.app()?.platforms.filter((p) => p.available && p.note) ?? [],
  );
  protected readonly screen = computed(() => screenOf(this.slug()));

  protected megabytes(bytes: number): string {
    const size = (bytes / 1_048_576).toLocaleString(this.i18n.lang(), {
      maximumFractionDigits: 1,
    });
    return `${size} ${this.t().apps.megabytes}`;
  }
}

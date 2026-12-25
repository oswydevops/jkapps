import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { I18n } from '../core/i18n';
import { PLATFORM_NAMES, PlatformView } from '../core/models';
import { Icon } from './icon';

@Component({
  selector: 'app-download-button',
  imports: [Icon],
  template: `
    @if (platform().available) {
      <a
        class="btn"
        [href]="platform().downloadUrl"
        [attr.aria-label]="t().apps.download(appName(), name())"
        (click)="onStart()"
      >
        <app-icon class="os" [name]="brand()" />
        <span>
          <small>{{ started() ? t().apps.started : t().apps.downloadFor }}</small>
          <b>{{ name() }}</b>
        </span>
        <app-icon class="go" [name]="started() ? 'check' : 'download'" />
      </a>
      <span class="sr-only" role="status">{{ started() ? t().apps.started : '' }}</span>
    } @else {
      <button type="button" class="off" disabled>
        <app-icon class="os" [name]="brand()" />
        <span>
          <small>{{ t().apps.unavailable }}</small>
          <b>{{ name() }}</b>
        </span>
      </button>
    }
  `,
  styles: `
    :host {
      display: inline-block;
    }
    .btn,
    .off {
      display: flex;
      justify-content: flex-start;
      gap: 14px;
      width: 100%;
      min-width: 216px;
      min-height: 66px;
      padding: 8px 20px;
      text-align: left;
    }
    .off {
      align-items: center;
      border: 2px dashed var(--line-strong);
      border-radius: 12px;
      background: none;
      color: var(--muted);
      cursor: not-allowed;
    }
    .os {
      --icon: 30px;
    }
    span {
      display: grid;
      line-height: 1.2;
    }
    small {
      font-size: 0.95rem;
      font-weight: 500;
    }
    b {
      font-size: 1.3rem;
      font-weight: 600;
    }
    .go {
      margin-left: auto;
    }
    .btn:hover .go {
      animation: drop 0.5s var(--snap);
    }
    @keyframes drop {
      40% {
        transform: translateY(6px);
      }
    }
  `,
})
export class DownloadButton {
  protected readonly t = inject(I18n).t;
  readonly platform = input.required<PlatformView>();
  readonly appName = input.required<string>();

  protected readonly name = computed(() => PLATFORM_NAMES[this.platform().id]);
  protected readonly brand = computed(() => (this.platform().id === 'ios' ? 'apple' : 'android'));
  protected readonly started = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected onStart(): void {
    this.started.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.started.set(false), 4000);
  }
}

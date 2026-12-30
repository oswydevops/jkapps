import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { I18n } from '../core/i18n';
import { PLATFORM_NAMES, PlatformView } from '../core/models';
import { checkDownload, downloadBegan, startDownload } from '../core/download';
import { Icon } from './icon';

type State = 'idle' | 'checking' | 'slow' | 'started' | 'failed';

/** A partir de aquí se avisa de que la conexión va lenta. */
const SLOW = 5000;

@Component({
  selector: 'app-download-button',
  imports: [Icon],
  template: `
    @if (platform().available) {
      <a
        class="btn"
        [href]="platform().downloadUrl"
        [class.busy]="busy()"
        [class.failed]="state() === 'failed'"
        [attr.aria-label]="t().apps.download(appName(), name())"
        [attr.aria-busy]="busy()"
        (click)="onClick($event)"
      >
        <app-icon class="os" [name]="brand()" />
        <span>
          <small>{{ message() || t().apps.downloadFor }}</small>
          <b>{{ state() === 'failed' ? t().apps.retry : name() }}</b>
        </span>
        @if (busy()) {
          <i class="go spinner"></i>
        } @else {
          <app-icon class="go" [name]="state() === 'started' ? 'check' : 'download'" />
        }
      </a>
      <span class="sr-only" role="status">{{ message() }}</span>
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
      padding: 8px 26px 8px 22px;
      border-radius: 999px;
      text-align: left;
      text-transform: none;
      letter-spacing: 0;
    }
    .off {
      align-items: center;
      border: 1px solid var(--line-strong);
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
      font-size: 0.88rem;
      font-weight: 500;
    }
    b {
      font-size: 1.2rem;
      font-weight: 700;
    }
    .go {
      margin-left: auto;
    }
    .busy {
      cursor: progress;
    }
    .failed {
      background: var(--paper);
    }
    .spinner {
      flex: none;
      width: 22px;
      height: 22px;
      border: 2.5px solid rgb(11 42 30 / 0.25);
      border-top-color: var(--ink);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
    .btn:not(.busy):hover .go {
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
  protected readonly state = signal<State>('idle');
  protected readonly busy = computed(() => this.state() === 'checking' || this.state() === 'slow');
  protected readonly message = computed(() => {
    const state = this.state();
    return state === 'idle' ? '' : this.t().apps[state];
  });
  private readonly leaving = new AbortController();
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.leaving.abort();
      clearTimeout(this.timer);
    });
  }

  protected onClick(event: MouseEvent): void {
    // Abrir en otra pestaña sigue siendo cosa del navegador.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!this.busy()) void this.download(this.platform().downloadUrl!);
  }

  private async download(url: string): Promise<void> {
    this.go('checking');
    this.after(SLOW, 'slow');
    const { signal } = this.leaving;
    try {
      await checkDownload(url, signal);
    } catch {
      if (!signal.aborted) this.go('failed');
      return;
    }
    if (signal.aborted) return;
    startDownload(url);
    await downloadBegan(url, signal);
    if (signal.aborted) return;
    this.go('started');
    this.after(6000, 'idle');
  }

  private go(state: State): void {
    clearTimeout(this.timer);
    this.state.set(state);
  }

  private after(ms: number, state: State): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.state.set(state), ms);
  }
}

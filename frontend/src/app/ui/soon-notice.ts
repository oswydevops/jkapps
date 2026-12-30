import { Component, inject, input } from '@angular/core';
import { I18n } from '../core/i18n';
import { Icon } from './icon';

/** Aviso con forma de notificación para las apps que aún no se publican. */
@Component({
  selector: 'app-soon-notice',
  imports: [Icon],
  template: `
    <span class="bell"><app-icon name="bell" /></span>
    <p>
      <b>{{ t().apps.soon }}</b>
      {{ t().apps.soonText(name()) }}
    </p>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      padding: 16px 18px;
      border: 1px solid rgb(198 242 78 / 0.45);
      border-radius: 18px;
      background: rgb(14 52 38 / 0.7);
    }
    .bell {
      --icon: 26px;
      flex: none;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--lime);
      color: var(--ink);
      transform-origin: 50% 0;
      animation: ring 1.1s 0.7s ease-in-out;
    }
    p {
      flex: 1 1 200px;
      line-height: 1.35;
    }
    b {
      display: block;
      font-size: 1.2rem;
      font-weight: 600;
    }
    @keyframes ring {
      20% {
        rotate: 14deg;
      }
      40% {
        rotate: -12deg;
      }
      60% {
        rotate: 8deg;
      }
      80% {
        rotate: -5deg;
      }
    }
  `,
})
export class SoonNotice {
  protected readonly t = inject(I18n).t;
  readonly name = input.required<string>();
}

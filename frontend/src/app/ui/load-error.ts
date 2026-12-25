import { Component, inject, input } from '@angular/core';
import { I18n } from '../core/i18n';

@Component({
  selector: 'app-load-error',
  template: `
    <div class="card notice" role="alert">
      <p>{{ t().loadError[what()] }}</p>
      <button type="button" class="btn ghost" (click)="resource().reload()">
        {{ t().loadError.retry }}
      </button>
    </div>
  `,
})
export class LoadError {
  protected readonly t = inject(I18n).t;
  readonly what = input.required<'services' | 'apps'>();
  readonly resource = input.required<{ reload(): boolean }>();
}

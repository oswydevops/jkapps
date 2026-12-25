import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="wrap page-head">
      <h1>{{ t().notFound.title }}</h1>
      <p class="lead">{{ t().notFound.text }}</p>
      <a routerLink="/" class="btn">{{ t().notFound.action }}</a>
    </div>
  `,
  styles: `
    .btn {
      margin-top: 32px;
    }
  `,
})
export class NotFound {
  protected readonly t = inject(I18n).t;
}

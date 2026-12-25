import { Component, inject } from '@angular/core';
import { I18n } from '../core/i18n';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer>
      <p class="muted">© {{ year }} J.K Apps, {{ t().shell.tagline }}</p>
    </footer>
  `,
  styles: `
    footer {
      padding: 26px clamp(16px, 2vw, 32px);
      border-top: 1px solid var(--line);
      text-align: center;
      font-size: 1rem;
    }
  `,
})
export class SiteFooter {
  protected readonly t = inject(I18n).t;
  protected readonly year = new Date().getFullYear();
}

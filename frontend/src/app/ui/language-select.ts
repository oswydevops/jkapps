import { Component, computed, inject } from '@angular/core';
import { I18n, LANGUAGES } from '../core/i18n';
import { Icon } from './icon';

/** Combo nativo de idiomas: funciona con teclado y abre el selector propio del móvil. */
@Component({
  selector: 'app-language-select',
  imports: [Icon],
  template: `
    <app-icon name="globe" />
    <span class="name" aria-hidden="true">{{ name() }}</span>
    <span class="code" aria-hidden="true">{{ i18n.lang() }}</span>
    <app-icon class="chevron" name="chevron" />
    <select #combo [attr.aria-label]="i18n.t().shell.language" (change)="i18n.use(combo.value)">
      @for (item of languages; track item.id) {
        <option [value]="item.id" [attr.lang]="item.id" [selected]="item.id === i18n.lang()">
          {{ item.name }}
        </option>
      }
    </select>
  `,
  styles: `
    :host {
      --icon: 20px;
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-height: 46px;
      padding: 0 12px;
      border: 1px solid var(--line-strong);
      border-radius: 12px;
      background: rgb(20 80 106 / 0.35);
      font-size: 1.06rem;
      font-weight: 500;
      white-space: nowrap;
      transition:
        background-color 0.2s,
        border-color 0.2s;
    }
    :host:hover {
      background: var(--raised);
      border-color: var(--sky);
    }
    :host:focus-within {
      outline: 2px solid var(--ember);
      outline-offset: 3px;
    }
    app-icon {
      color: var(--sky);
    }
    .code {
      display: none;
      text-transform: uppercase;
    }
    .chevron {
      --icon: 16px;
    }
    /* El select cubre todo el control: el texto visible va debajo */
    select {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
    }
    option {
      background: var(--panel);
      color: var(--text);
    }
    @media (max-width: 1240px) {
      .name {
        display: none;
      }
      .code {
        display: inline;
      }
    }
  `,
})
export class LanguageSelect {
  protected readonly i18n = inject(I18n);
  protected readonly languages = LANGUAGES;
  protected readonly name = computed(
    () => LANGUAGES.find((item) => item.id === this.i18n.lang())!.name,
  );
}

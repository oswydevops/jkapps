import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { I18n, LANGUAGES } from '../core/i18n';
import { Icon } from './icon';

/**
 * Combo de idiomas (patrón ARIA «select-only combobox»): el foco se queda en el botón y las
 * flechas mueven la opción resaltada.
 */
@Component({
  selector: 'app-language-select',
  imports: [Icon],
  host: {
    '(document:pointerdown)': 'closeOutside($event)',
    '(focusout)': 'open.set(false)',
  },
  template: `
    <button
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-controls="idiomas"
      [attr.aria-expanded]="open()"
      [attr.aria-activedescendant]="open() ? 'idioma-' + languages[active()].id : null"
      [attr.aria-label]="i18n.t().shell.language + ': ' + languages[selected()].name"
      (click)="toggle()"
      (keydown)="onKey($event)"
    >
      <app-icon name="globe" />
      <span class="name">{{ languages[selected()].name }}</span>
      <span class="code">{{ i18n.lang() }}</span>
      <app-icon class="chevron" name="chevron" />
    </button>
    <ul
      id="idiomas"
      role="listbox"
      [class.open]="open()"
      [attr.aria-label]="i18n.t().shell.language"
      (pointerdown)="$event.preventDefault()"
    >
      @for (item of languages; track item.id) {
        <li
          role="option"
          [id]="'idioma-' + item.id"
          [attr.lang]="item.id"
          [attr.aria-selected]="$index === selected()"
          [class.active]="$index === active()"
          (pointerenter)="active.set($index)"
          (click)="choose($index)"
        >
          <span class="badge" aria-hidden="true">{{ item.id }}</span>
          {{ item.name }}
          <app-icon name="check" />
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
    }
    button {
      --icon: 20px;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-height: 46px;
      padding: 0 14px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      background: #0b2a1f;
      font-size: 1rem;
      font-weight: 500;
      white-space: nowrap;
      transition:
        background-color 0.2s,
        border-color 0.2s;
    }
    button:hover,
    button[aria-expanded='true'] {
      background: var(--raised);
      border-color: var(--lime);
    }
    button app-icon {
      color: var(--lime);
    }
    .code {
      display: none;
      text-transform: uppercase;
    }
    .chevron {
      --icon: 16px;
      transition: transform 0.3s var(--ease);
    }
    [aria-expanded='true'] .chevron {
      transform: rotate(180deg);
    }
    /* La misma píldora clara del menú, desplegada */
    ul {
      position: absolute;
      z-index: 2;
      top: calc(100% + 10px);
      right: 0;
      display: grid;
      gap: 4px;
      min-width: 212px;
      padding: 8px;
      border-radius: 26px;
      background: var(--paper);
      color: var(--ink);
      box-shadow: 0 26px 54px -12px rgb(0 0 0 / 0.75);
      visibility: hidden;
      opacity: 0;
      transform: translateY(-10px) scale(0.96);
      transform-origin: 85% 0;
      transition:
        opacity 0.16s,
        transform 0.28s var(--ease),
        visibility 0.16s;
    }
    ul.open {
      visibility: visible;
      opacity: 1;
      transform: none;
    }
    li {
      --icon: 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 50px;
      padding: 0 16px 0 8px;
      border-radius: 999px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.15s;
    }
    li.active {
      background: rgb(11 42 30 / 0.11);
    }
    li[aria-selected='true'] {
      background: var(--ink);
      color: #fff;
    }
    /* Con el teclado, la opción elegida también muestra que está resaltada */
    li.active[aria-selected='true'] {
      box-shadow: inset 0 0 0 2px var(--lime);
    }
    .badge {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border: 1px solid rgb(11 42 30 / 0.3);
      border-radius: 50%;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }
    [aria-selected='true'] .badge {
      border-color: var(--lime);
      background: var(--lime);
      color: var(--ink);
    }
    li app-icon {
      margin-left: auto;
      color: var(--lime);
      opacity: 0;
    }
    [aria-selected='true'] app-icon {
      opacity: 1;
    }
    @media (max-width: 1420px) {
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
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly languages = LANGUAGES;
  protected readonly selected = computed(() =>
    LANGUAGES.findIndex((item) => item.id === this.i18n.lang()),
  );
  protected readonly open = signal(false);
  /** Opción resaltada con las flechas o el cursor. */
  protected readonly active = signal(0);

  protected toggle(): void {
    if (this.open()) this.open.set(false);
    else this.show();
  }

  protected choose(index: number): void {
    this.i18n.use(LANGUAGES[index].id);
    this.open.set(false);
  }

  protected onKey(event: KeyboardEvent): void {
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.altKey || key === 'Tab') return;
    const last = LANGUAGES.length - 1;

    if (!this.open()) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        this.show();
      }
      return;
    }
    if (key === 'Escape') {
      // Solo cierra la lista, no el menú del móvil.
      event.stopPropagation();
      this.open.set(false);
    } else if (key === 'Enter' || key === ' ') {
      this.choose(this.active());
    } else if (key === 'ArrowDown') {
      this.active.update((i) => Math.min(i + 1, last));
    } else if (key === 'ArrowUp') {
      this.active.update((i) => Math.max(i - 1, 0));
    } else if (key === 'Home') {
      this.active.set(0);
    } else if (key === 'End') {
      this.active.set(last);
    } else {
      const match = LANGUAGES.findIndex((item) => item.name[0].toLowerCase() === key.toLowerCase());
      if (match < 0) return;
      this.active.set(match);
    }
    event.preventDefault();
  }

  protected closeOutside(event: Event): void {
    if (!this.host.contains(event.target as Node)) this.open.set(false);
  }

  private show(): void {
    this.active.set(this.selected());
    this.open.set(true);
  }
}

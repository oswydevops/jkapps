import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { TEXTS } from './texts';

export const LANGUAGES = [
  { id: 'es', name: 'Español' },
  { id: 'en', name: 'English' },
  { id: 'fr', name: 'Français' },
] as const;
export type Lang = (typeof LANGUAGES)[number]['id'];

/** Idioma de quien entra por primera vez. */
const DEFAULT: Lang = 'fr';
const KEY = 'jkapps.idioma';
const isLang = (value: unknown): value is Lang => LANGUAGES.some((l) => l.id === value);

// localStorage lanza un error si el navegador bloquea el almacenamiento.
function stored(): Lang {
  try {
    const value = localStorage.getItem(KEY);
    return isLang(value) ? value : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/** Idioma del sitio. Se guarda en el navegador y se recupera en la siguiente visita. */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly current = signal<Lang>(stored());
  readonly lang = this.current.asReadonly();
  readonly t = computed(() => TEXTS[this.current()]);

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    effect(() => (root.lang = this.current()));
  }

  use(value: string): void {
    if (!isLang(value)) return;
    this.current.set(value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Sin almacenamiento el idioma dura lo que dure la visita.
    }
  }
}

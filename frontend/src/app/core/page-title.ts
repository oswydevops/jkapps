import { Injectable, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Api } from './api';
import { I18n } from './i18n';
import type { Texts } from './texts';

export type PageKey = Exclude<keyof Texts['meta'], 'description'>;

/** Las rutas dan la clave del título; aquí se traduce y se actualiza al cambiar de idioma. */
@Injectable()
export class PageTitle extends TitleStrategy {
  private readonly page = signal<{ key: PageKey; slug?: string } | null>(null);

  constructor() {
    super();
    const title = inject(Title);
    const meta = inject(Meta);
    const api = inject(Api);
    const { t } = inject(I18n);
    effect(() => {
      const page = this.page();
      if (!page) return;
      const { key, slug } = page;
      const name = api.apps().find((app) => app.slug === slug)?.name ?? t().meta[key];
      title.setTitle(key === 'home' ? `J.K Apps | ${name}` : `${name} | J.K Apps`);
      meta.updateTag({ name: 'description', content: t().meta.description });
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    this.page.set({
      key: this.buildTitle(snapshot) as PageKey,
      slug: route.paramMap.get('slug') ?? undefined,
    });
  }
}

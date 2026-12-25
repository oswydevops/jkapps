import { httpResource } from '@angular/common/http';
import { Injectable, inject, linkedSignal } from '@angular/core';
import { I18n } from './i18n';
import { AppView, ServicesData } from './models';

/** Catálogo compartido: se pide una vez y lo reutilizan todas las vistas. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly lang = inject(I18n).lang;

  readonly appsResource = httpResource<AppView[]>(() => `/api/apps?lang=${this.lang()}`);
  readonly servicesResource = httpResource<ServicesData>(() => `/api/services?lang=${this.lang()}`);

  // value() lanza si la petición falló, por eso se comprueba antes con hasValue().
  // Al cambiar de idioma se conserva lo anterior hasta que llega la traducción: así nada parpadea.
  readonly apps = linkedSignal<AppView[] | undefined, AppView[]>({
    source: () => (this.appsResource.hasValue() ? this.appsResource.value() : undefined),
    computation: (value, previous) => value ?? previous?.value ?? [],
  }).asReadonly();
  readonly services = linkedSignal<ServicesData | undefined, ServicesData>({
    source: () => (this.servicesResource.hasValue() ? this.servicesResource.value() : undefined),
    computation: (value, previous) => value ?? previous?.value ?? { services: [], offers: [] },
  }).asReadonly();
}

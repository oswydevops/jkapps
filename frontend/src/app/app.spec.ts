import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { I18n } from './core/i18n';
import { PageTitle } from './core/page-title';
import { AppView } from './core/models';
import { LanguageSelect } from './ui/language-select';

const app = (
  slug: string,
  status: AppView['status'],
  platforms: AppView['platforms'],
): AppView => ({
  slug,
  status,
  beta: status === 'available',
  name: slug,
  tagline: 't',
  description: 'd',
  version: '1.0.0',
  icon: 'i.svg',
  category: 'c',
  languages: ['Español'],
  features: [],
  platforms,
});
const APPS = [
  app('movil', 'available', [
    {
      id: 'android',
      requirement: 'Android 7',
      note: 'Nota de instalación',
      available: true,
      sizeBytes: 1_048_576,
      downloadUrl: '/api/apps/movil/download/android',
    },
    { id: 'ios', requirement: 'iPhone', available: false, sizeBytes: null, downloadUrl: null },
  ]),
  app('futura', 'soon', [
    { id: 'android', requirement: 'Android', available: false, sizeBytes: null, downloadUrl: null },
  ]),
];

describe('Sitio J.K Apps', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.setItem('jkapps.idioma', 'es');
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: TitleStrategy, useClass: PageTitle },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  const answer = () => {
    const pending = (path: string) => http.match((r) => r.url.startsWith(path + '?lang='));
    pending('/api/apps').forEach((r) => r.flush(APPS));
    pending('/api/services').forEach((r) => r.flush({ services: [], offers: [] }));
  };

  async function visit(url: string) {
    await harness.navigateByUrl(url);
    TestBed.tick();
    answer();
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  }

  it('cambia todo al elegir otro idioma', async () => {
    const page = await visit('/apps/movil');
    expect(document.title).toBe('movil | J.K Apps');
    expect(page.textContent).toContain('Descargar para');

    const picker = TestBed.createComponent(LanguageSelect);
    await picker.whenStable();
    const host = picker.nativeElement as HTMLElement;
    const combo = host.querySelector<HTMLButtonElement>('[role=combobox]')!;
    const options = [...host.querySelectorAll<HTMLElement>('[role=option]')];
    expect(options.map((o) => o.lang)).toEqual(['es', 'en', 'fr']);
    expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    combo.click();
    await picker.whenStable();
    expect(combo.getAttribute('aria-expanded')).toBe('true');
    options[2].click();
    TestBed.tick();
    http.expectOne('/api/apps?lang=fr').flush(APPS);
    answer();
    await harness.fixture.whenStable();

    expect(page.textContent).toContain('Télécharger pour');
    expect(page.textContent).toContain('1 Mo');
    expect(document.documentElement.lang).toBe('fr');
    expect((await visit('/servicios')).textContent).toContain('et offres');
    expect(document.title).toBe('Services et offres | J.K Apps');
  });

  it('el combo de idiomas se maneja con el teclado', async () => {
    const picker = TestBed.createComponent(LanguageSelect);
    await picker.whenStable();
    const combo = (picker.nativeElement as HTMLElement).querySelector('button')!;
    const press = async (key: string) => {
      combo.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await picker.whenStable();
    };
    const { lang } = TestBed.inject(I18n);

    await press('ArrowDown');
    expect(combo.getAttribute('aria-activedescendant')).toBe('idioma-es');
    await press('End');
    await press('Escape');
    expect(combo.getAttribute('aria-expanded')).toBe('false');
    expect(lang()).toBe('es');

    await press('ArrowDown');
    await press('ArrowDown');
    await press('Enter');
    expect(combo.getAttribute('aria-expanded')).toBe('false');
    expect(lang()).toBe('en');
  });

  it('«Pedir cotización» abre el WhatsApp de la empresa', async () => {
    const page = await visit('/');
    expect(page.querySelector('.actions .btn')!.getAttribute('href')).toBe(
      'https://wa.me/5363242069',
    );
  });

  it('abre en francés la primera vez y recuerda el idioma elegido', () => {
    localStorage.clear();
    TestBed.resetTestingModule();
    expect(TestBed.inject(I18n).lang()).toBe('fr');
    TestBed.inject(I18n).use('en');
    TestBed.resetTestingModule();
    expect(TestBed.inject(I18n).lang()).toBe('en');
    localStorage.setItem('jkapps.idioma', 'xx');
    TestBed.resetTestingModule();
    expect(TestBed.inject(I18n).lang()).toBe('fr');
  });

  it('solo permite descargar Android; iOS queda deshabilitado', async () => {
    const page = await visit('/apps');
    const links = [...page.querySelectorAll('app-download-button a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(links).toEqual(['/api/apps/movil/download/android']);
    const off = page.querySelector<HTMLButtonElement>('app-download-button button')!;
    expect(off.disabled).toBe(true);
    expect(off.textContent).toContain('iOS');
  });

  describe('botón de descarga', () => {
    let reply: (ready: boolean) => void;
    let launched: string[];

    beforeEach(() => {
      launched = [];
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement,
      ) {
        launched.push(this.getAttribute('href')!);
      });
      const check = new Promise<Response>((resolve) => {
        reply = (ready) => resolve(Response.json({ ready }));
      });
      vi.stubGlobal('fetch', (url: string) =>
        url.endsWith('/check') ? check : Promise.resolve(new Response(null)),
      );
    });
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    async function press() {
      const page = await visit('/apps/movil');
      const link = page.querySelector<HTMLElement>('app-download-button a')!;
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await harness.fixture.whenStable();
      return link;
    }

    it('muestra la carga y solo marca el check cuando el archivo responde', async () => {
      const link = await press();
      expect(link.textContent).toContain('Comprobando');
      expect(link.querySelector('.spinner')).not.toBeNull();
      expect(launched).toEqual([]);

      reply(true);
      await vi.waitFor(() => expect(launched).toEqual(['/api/apps/movil/download/android']));
      expect(link.textContent).not.toContain('Descarga iniciada');
      await vi.waitFor(() => expect(link.textContent).toContain('Descarga iniciada'), 2000);
      expect(link.querySelector('.spinner')).toBeNull();
    });

    it('descarga aunque el navegador bloquee la consulta a GitHub', async () => {
      const check = Response.json({ ready: true });
      vi.stubGlobal('fetch', (url: string) =>
        url.endsWith('/check') ? Promise.resolve(check) : Promise.reject(new TypeError('CSP')),
      );
      const link = await press();
      await vi.waitFor(() => expect(launched).toEqual(['/api/apps/movil/download/android']));
      expect(link.textContent).not.toContain('Reintentar');
    });

    it('avisa y deja reintentar si el archivo no está', async () => {
      const link = await press();
      reply(false);
      await vi.waitFor(() => expect(link.textContent).toContain('Reintentar'));
      expect(launched).toEqual([]);
    });
  });

  it('anuncia las apps próximas sin ofrecer descarga', async () => {
    const page = await visit('/apps');
    const card = page.querySelector('.next')!;
    expect(card.textContent).toContain('Próximamente');
    expect(card.querySelector('app-download-button, .btn')).toBeNull();
  });

  it('muestra la ficha con peso y aviso de instalación', async () => {
    const page = await visit('/apps/movil');
    expect(page.textContent).toContain('1 MB');
    expect(page.textContent).toContain('Nota de instalación');
  });

  it('marca las apps en fase de pruebas', async () => {
    for (const url of ['/', '/apps', '/apps/movil']) {
      expect((await visit(url)).textContent, url).toContain('Fase de pruebas');
    }
  });

  it('avisa si la app no existe', async () => {
    expect((await visit('/apps/nada')).textContent).toContain('No encontramos esa aplicación');
  });

  it('la página de contacto ya no existe', async () => {
    expect((await visit('/contacto')).textContent).toContain('Esta página no existe');
  });
});

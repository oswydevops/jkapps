import { mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dirs = vi.hoisted(() => ({ DATA_DIR: '', STORAGE_DIR: '' }));
vi.mock('../paths.js', () => dirs);
const { CatalogService } = await import('./catalog.service.js');

describe('CatalogService', () => {
  let root: string;
  let android: string;
  const service = new CatalogService();

  const configure = (platform: object, app: object = {}) =>
    writeFile(
      join(root, 'apps.json'),
      JSON.stringify([
        {
          slug: 'demo',
          name: 'Demo',
          status: 'available',
          platforms: [{ id: 'android', requirement: 'Android', ...platform }],
          ...app,
        },
      ]),
    );

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'jk-'));
    dirs.DATA_DIR = root;
    dirs.STORAGE_DIR = root;
    android = join(root, 'apps', 'demo', 'android');
    await mkdir(android, { recursive: true });
    await configure({});
  });
  afterEach(() => rm(root, { recursive: true }));

  it('marca la plataforma como no disponible si no hay archivo', async () => {
    await writeFile(join(android, '.gitkeep'), '');
    const [platform] = (await service.getApp('demo')).platforms;
    expect(platform).toMatchObject({
      available: false,
      downloadUrl: null,
      sizeBytes: null,
    });
    await expect(service.resolveDownload('demo', 'android')).rejects.toThrow(
      'todavía no tiene',
    );
  });

  it('ofrece el .apk más reciente en cuanto se copia a la carpeta', async () => {
    await writeFile(join(android, 'z-vieja.apk'), 'a');
    await utimes(join(android, 'z-vieja.apk'), 1, 1);
    await writeFile(join(android, 'a-nueva.apk'), 'abc');
    const [platform] = (await service.getApp('demo')).platforms;
    expect(platform).toMatchObject({ available: true, sizeBytes: 3 });
    expect(await service.resolveDownload('demo', 'android')).toMatchObject({
      fileName: 'a-nueva.apk',
    });
  });

  it('da prioridad al enlace de la tienda', async () => {
    await configure({ url: 'https://play.example/demo' });
    const [view] = await service.listApps();
    expect(view.platforms[0].downloadUrl).toBe(
      '/api/apps/demo/download/android',
    );
    expect(await service.resolveDownload('demo', 'android')).toEqual({
      kind: 'redirect',
      url: 'https://play.example/demo',
    });
  });

  it.each([
    ['plataforma deshabilitada', { disabled: true }, {}],
    ['app anunciada como próxima', {}, { status: 'soon' }],
  ])(
    'bloquea la descarga aunque exista el archivo: %s',
    async (_, platform, app) => {
      await writeFile(join(android, 'demo.apk'), 'abc');
      await configure(platform, app);
      expect((await service.getApp('demo')).platforms[0]).toMatchObject({
        available: false,
        downloadUrl: null,
      });
      await expect(service.resolveDownload('demo', 'android')).rejects.toThrow(
        'no está disponible',
      );
    },
  );
});

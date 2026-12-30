import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { readFile } from 'node:fs/promises';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/setup.js';

describe('API', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    setupApp(app);
    await app.init();
  });
  afterAll(() => app.close());

  it('lista las apps con el estado de cada plataforma', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/apps')
      .expect(200);
    const list = body as {
      slug: string;
      platforms: { available: boolean; downloadUrl: string | null }[];
    }[];
    expect(
      list.map((a) => [a.slug, a.platforms.map((p) => p.downloadUrl)]),
    ).toEqual([
      ['facturo', ['/api/apps/facturo/download/android', null]],
      ['fleetora', ['/api/apps/fleetora/download/android', null]],
    ]);
    for (const p of list.flatMap((a) => a.platforms)) {
      expect(p.available).toBe(p.downloadUrl !== null);
    }
  });

  it.each([
    ['fr', 'Applications mobiles'],
    ['en', 'Mobile apps'],
    ['es', 'Aplicaciones móviles'],
    ['xx', 'Aplicaciones móviles'],
  ])('responde en el idioma pedido: %s', async (lang, title) => {
    const { body } = await request(app.getHttpServer())
      .get('/api/services?lang=' + lang)
      .expect(200);
    expect((body as { services: { title: string }[] }).services[0].title).toBe(
      title,
    );
  });

  it.each(['apps', 'services'])(
    'cada texto de %s.json tiene los tres idiomas',
    async (file) => {
      const check = (value: unknown): void => {
        if (value === null || typeof value !== 'object') return;
        if ('es' in value) {
          expect(Object.keys(value)).toEqual(['es', 'en', 'fr']);
        }
        Object.values(value).forEach(check);
      };
      check(JSON.parse(await readFile(`data/${file}.json`, 'utf8')));
    },
  );

  it.each([
    '/api/apps/nada',
    '/api/apps/facturo/download/windows',
    '/api/apps/facturo/download/ios',
    '/api/apps/fleetora/download/ios',
    '/api/apps/ferrestock',
    '/api/sites',
    '/api/contact',
    '/api/apps/facturo/download/..%2F..%2Fandroid',
  ])('responde 404 en %s', (url) =>
    request(app.getHttpServer()).get(url).expect(404),
  );
});

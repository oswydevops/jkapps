import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CatalogController } from './catalog/catalog.controller.js';
import { CatalogService } from './catalog/catalog.service.js';
import { WEB_DIR } from './paths.js';

// En producción la API también sirve el sitio compilado, si existe.
const web = existsSync(join(WEB_DIR, 'index.html'))
  ? [
      ServeStaticModule.forRoot({
        rootPath: WEB_DIR,
        exclude: ['/api/{*rest}'],
        serveStaticOptions: {
          // El nombre lleva un hash del contenido: nunca cambian, se guardan un año.
          setHeaders: (res, path) => {
            if (/-[\w-]{8}\.(js|css|woff2)$/.test(path)) {
              res.setHeader(
                'Cache-Control',
                'public, max-age=31536000, immutable',
              );
            }
          },
        },
      }),
    ]
  : [];

@Module({
  imports: web,
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class AppModule {}

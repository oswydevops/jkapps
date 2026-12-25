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
      }),
    ]
  : [];

@Module({
  imports: web,
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class AppModule {}

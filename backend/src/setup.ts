import type { INestApplication } from '@nestjs/common';
import compression from 'compression';
import helmet from 'helmet';

/** Configuración compartida por el servidor y las pruebas. */
export function setupApp(app: INestApplication): void {
  app.use(compression());
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Angular inserta los estilos de componentes en etiquetas <style>.
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:', 'blob:'],
          // Las descargas se comprueban en el dominio que las aloja (GitHub).
          'connect-src': ["'self'", 'https:'],
          'upgrade-insecure-requests': null,
        },
      },
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
  });
}

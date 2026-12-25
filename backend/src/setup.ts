import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';

/** Configuración compartida por el servidor y las pruebas. */
export function setupApp(app: INestApplication): void {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Angular inserta los estilos de componentes en etiquetas <style>.
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:', 'blob:'],
          'upgrade-insecure-requests': null,
        },
      },
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
  });
}

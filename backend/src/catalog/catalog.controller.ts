import { Controller, Get, Header, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CatalogService } from './catalog.service.js';
import { parseLang } from './localize.js';

@Controller('api')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('apps')
  apps(@Query('lang') lang: unknown) {
    return this.catalog.listApps(parseLang(lang));
  }

  @Get('apps/:slug')
  app(@Param('slug') slug: string, @Query('lang') lang: unknown) {
    return this.catalog.getApp(slug, parseLang(lang));
  }

  @Get('services')
  services(@Query('lang') lang: unknown) {
    return this.catalog.getServices(parseLang(lang));
  }

  @Get('apps/:slug/download/:platform/check')
  @Header('Cache-Control', 'no-store')
  async check(
    @Param('slug') slug: string,
    @Param('platform') platform: string,
  ): Promise<{ ready: boolean }> {
    return { ready: await this.catalog.isDownloadReady(slug, platform) };
  }

  @Get('apps/:slug/download/:platform')
  async download(
    @Param('slug') slug: string,
    @Param('platform') platform: string,
    @Res() res: Response,
  ): Promise<void> {
    const target = await this.catalog.resolveDownload(slug, platform);
    if (target.kind === 'redirect') {
      res.redirect(302, target.url);
      return;
    }
    if (target.fileName.toLowerCase().endsWith('.apk')) {
      res.type('application/vnd.android.package-archive');
    } else {
      res.type('application/octet-stream');
    }
    // Express añade Content-Length y soporta reanudar descargas (Range).
    res.download(target.path, target.fileName, { dotfiles: 'allow' });
  }
}

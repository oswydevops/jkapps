import { Injectable, NotFoundException } from '@nestjs/common';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { DATA_DIR, STORAGE_DIR } from '../paths.js';
import { type Lang, localize } from './localize.js';
import type {
  AppSource,
  AppView,
  DownloadTarget,
  PlatformId,
  PlatformSource,
  PlatformView,
} from './catalog.types.js';

const EXTENSIONS: Record<PlatformId, string> = {
  android: '.apk',
  ios: '.ipa',
};

interface StoredFile {
  path: string;
  name: string;
  size: number;
  modified: number;
}

@Injectable()
export class CatalogService {
  async listApps(lang: Lang = 'es'): Promise<AppView[]> {
    const apps = await this.readApps(lang);
    return Promise.all(apps.map((app) => this.toView(app)));
  }

  async getApp(slug: string, lang: Lang = 'es'): Promise<AppView> {
    return this.toView(await this.findApp(slug, lang));
  }

  getServices(lang: Lang = 'es'): Promise<unknown> {
    return this.readJson('services.json', lang);
  }

  async resolveDownload(
    slug: string,
    platformId: string,
  ): Promise<DownloadTarget> {
    const app = await this.findApp(slug, 'es');
    const platform = app.platforms.find((p) => p.id === platformId);
    if (!platform) {
      throw new NotFoundException(
        `${app.name} no tiene versión para esa plataforma.`,
      );
    }
    if (this.isBlocked(app, platform)) {
      throw new NotFoundException(
        `${app.name} no está disponible para esa plataforma.`,
      );
    }
    if (platform.url) return { kind: 'redirect', url: platform.url };

    const file = await this.latestFile(app.slug, platform.id);
    if (!file) {
      throw new NotFoundException(
        `${app.name} todavía no tiene un archivo para esa plataforma.`,
      );
    }
    return { kind: 'file', path: file.path, fileName: file.name };
  }

  private isBlocked(app: AppSource, platform: PlatformSource): boolean {
    return app.status === 'soon' || platform.disabled === true;
  }

  private async toView(app: AppSource): Promise<AppView> {
    const platforms = await Promise.all(
      app.platforms.map((p) => this.toPlatformView(app, p)),
    );
    return { ...app, platforms };
  }

  private async toPlatformView(
    app: AppSource,
    platform: PlatformSource,
  ): Promise<PlatformView> {
    const blocked = this.isBlocked(app, platform);
    const file =
      platform.url || blocked
        ? null
        : await this.latestFile(app.slug, platform.id);
    const available = !blocked && Boolean(platform.url || file);
    return {
      id: platform.id,
      requirement: platform.requirement,
      note: platform.note,
      available,
      sizeBytes: file?.size ?? null,
      downloadUrl: available
        ? (platform.url ?? `/api/apps/${app.slug}/download/${platform.id}`)
        : null,
    };
  }

  /**
   * El instalador más reciente de storage/apps/<app>/<plataforma>/.
   * slug e id salen de apps.json, nunca de la URL, así que no hay rutas arbitrarias.
   */
  private async latestFile(
    slug: string,
    platform: PlatformId,
  ): Promise<StoredFile | null> {
    const extension = EXTENSIONS[platform];
    const dir = join(STORAGE_DIR, 'apps', slug, platform);
    const names = await readdir(dir).catch(() => [] as string[]);
    const files = await Promise.all(
      names
        .filter((name) => name.toLowerCase().endsWith(extension))
        .map(async (name) => {
          const path = join(dir, name);
          const info = await stat(path);
          return { path, name, size: info.size, modified: info.mtimeMs };
        }),
    );
    return files.sort((a, b) => b.modified - a.modified)[0] ?? null;
  }

  private async findApp(slug: string, lang: Lang): Promise<AppSource> {
    const app = (await this.readApps(lang)).find((a) => a.slug === slug);
    if (!app) throw new NotFoundException('Esa aplicación no existe.');
    return app;
  }

  private readApps(lang: Lang): Promise<AppSource[]> {
    return this.readJson<AppSource[]>('apps.json', lang);
  }

  /** Se lee en cada petición: editar un JSON se refleja sin reiniciar. */
  private async readJson<T>(file: string, lang: Lang): Promise<T> {
    const data: unknown = JSON.parse(
      await readFile(join(DATA_DIR, file), 'utf8'),
    );
    return localize(data, lang) as T;
  }
}

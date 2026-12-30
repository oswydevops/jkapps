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

/** Lo que se espera a GitHub antes de dar la descarga por buena. */
const PATIENCE = 1500;
/** Lo que se recuerda que un archivo está publicado. */
const REMEMBER = 5 * 60_000;

@Injectable()
export class CatalogService {
  /** Archivos vistos en GitHub y hasta cuándo darlos por publicados. */
  private readonly published = new Map<string, number>();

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

  /**
   * Dice si el archivo de la descarga sigue publicado. Solo contesta que no cuando lo sabe seguro: si
   * GitHub tarda o este servidor no llega a él, la descarga no debe esperar ni quedar bloqueada.
   */
  async isDownloadReady(slug: string, platformId: string): Promise<boolean> {
    const target = await this.resolveDownload(slug, platformId);
    if (target.kind === 'file') return true;
    if ((this.published.get(target.url) ?? 0) > Date.now()) return true;
    let timer: NodeJS.Timeout | undefined;
    const patience = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(true), PATIENCE);
    });
    const ready = await Promise.race([this.isPublished(target.url), patience]);
    clearTimeout(timer);
    return ready;
  }

  private async isPublished(url: string): Promise<boolean> {
    try {
      const { ok, status } = await fetch(url, {
        method: 'HEAD',
        signal: AbortSignal.timeout(15_000),
      });
      if (ok) this.published.set(url, Date.now() + REMEMBER);
      return status !== 404 && status !== 410;
    } catch {
      return true;
    }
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
        ? `/api/apps/${app.slug}/download/${platform.id}`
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

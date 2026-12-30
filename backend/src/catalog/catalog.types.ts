export type PlatformId = 'android' | 'ios';

/** Una plataforma de data/apps.json, ya en el idioma pedido (ver localize.ts). */
export interface PlatformSource {
  id: PlatformId;
  requirement: string;
  /** Tienda o enlace externo. Si existe, tiene prioridad sobre el archivo local. */
  url?: string;
  /** Oculta la descarga aunque exista un archivo o un enlace. */
  disabled?: boolean;
  note?: string;
}

export interface AppSource {
  slug: string;
  name: string;
  /** 'soon' anuncia la app y bloquea todas sus descargas. */
  status: 'available' | 'soon';
  /** Muestra la etiqueta «Fase de pruebas». */
  beta?: boolean;
  tagline: string;
  description: string;
  version: string;
  icon: string;
  category: string;
  languages: string[];
  features: { title: string; text: string }[];
  /** En qué países funciona. */
  availability?: string;
  platforms: PlatformSource[];
}

/** Una plataforma tal como la recibe el navegador. */
export interface PlatformView {
  id: PlatformId;
  requirement: string;
  note?: string;
  available: boolean;
  sizeBytes: number | null;
  downloadUrl: string | null;
}

export type AppView = Omit<AppSource, 'platforms'> & {
  platforms: PlatformView[];
};

export type DownloadTarget =
  | { kind: 'redirect'; url: string }
  | { kind: 'file'; path: string; fileName: string };

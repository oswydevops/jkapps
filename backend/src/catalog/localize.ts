export const LANGS = ['es', 'en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];

export const parseLang = (value: unknown): Lang =>
  LANGS.find((lang) => lang === value) ?? 'es';

/**
 * En los JSON de data/ un texto traducido se escribe { "es": …, "en": …, "fr": … }.
 * Deja solo el idioma pedido; si falta esa traducción, usa el español.
 */
export function localize(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((item) => localize(item, lang));
  if (value === null || typeof value !== 'object') return value;
  if ('es' in value) {
    return (value as Partial<Record<Lang, unknown>>)[lang] ?? value.es;
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, localize(item, lang)]),
  );
}

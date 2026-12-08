export const GALLERY_BASE = "/apps/butcem/gallery-20261208";

export const devices = ["pro-max", "duo-open", "duo-closed"] as const;
export const languages = ["tr", "en"] as const;
export const themes = ["light", "dark"] as const;
export type Device = (typeof devices)[number];
export type Language = (typeof languages)[number];
export type GalleryTheme = (typeof themes)[number];

export type GalleryEntry = {
  device: Device;
  lang: Language;
  theme: GalleryTheme;
  name: string;
  tr: string;
  en: string;
  width: number;
  height: number;
};

export function parseGalleryEntries(data: unknown): GalleryEntry[] {
  if (!Array.isArray(data)) return [];

  const seen = new Set<string>();
  return data.filter((entry: unknown): entry is GalleryEntry => {
    if (typeof entry !== "object" || entry === null) return false;
    const { device, lang, theme, name, tr, en, width, height } =
      entry as Partial<GalleryEntry>;
    if (
      !device || !devices.includes(device) ||
      !lang || !languages.includes(lang) ||
      !theme || !themes.includes(theme) ||
      typeof name !== "string" || !/^[a-z0-9][a-z0-9_-]{0,95}$/i.test(name) ||
      typeof tr !== "string" || !tr.trim() ||
      typeof en !== "string" || !en.trim() ||
      typeof width !== "number" || !Number.isInteger(width) || width < 1 || width > 8192 ||
      typeof height !== "number" || !Number.isInteger(height) || height < 1 || height > 8192
    ) return false;

    const key = `${device}/${lang}/${theme}/${name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function galleryImagePath({ device, lang, theme, name }: GalleryEntry) {
  return `${GALLERY_BASE}/${device}/${lang}/${theme}/${name}.webp`;
}

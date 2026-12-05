export const LOCALES = ["en", "zh-Hans", "zh-Hant", "ja", "es"] as const;

export type Locale = (typeof LOCALES)[number];

export type Localized = Record<Locale, string>;

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
  ja: "日本語",
  es: "Español",
};

export const APP_TITLES: Record<Locale, string> = {
  en: "Ink & Inclination",
  "zh-Hans": "墨迹与心意",
  "zh-Hant": "墨跡與心意",
  ja: "インクと心意",
  es: "Ink & Inclination",
};

export function pick(text: Localized, locale: Locale): string {
  return text[locale] || text.en;
}

export function L(en: string, zhHans: string, zhHant: string, ja: string, es: string): Localized {
  return { en, "zh-Hans": zhHans, "zh-Hant": zhHant, ja, es };
}

/** Map a browser or saved tag onto a supported locale. Legacy zh / zh-CN become Simplified Chinese. */
export function normalizeLocale(value: unknown): Locale | null {
  if (typeof value !== "string") return null;
  const tag = value.trim().toLowerCase().replace(/_/g, "-");
  if (tag === "en") return "en";
  if (tag === "ja" || tag.startsWith("ja-")) return "ja";
  if (tag === "es" || tag.startsWith("es-")) return "es";
  if (tag === "zh-hans" || tag === "zh-cn" || tag === "zh" || tag === "zh-sg") return "zh-Hans";
  if (tag === "zh-hant" || tag === "zh-tw" || tag === "zh-hk" || tag === "zh-mo") return "zh-Hant";
  if (tag.startsWith("zh")) {
    if (tag.includes("hant") || tag.endsWith("-tw") || tag.endsWith("-hk") || tag.endsWith("-mo")) return "zh-Hant";
    return "zh-Hans";
  }
  return null;
}

export function detectLocale(language: string | undefined): Locale {
  return normalizeLocale(language) ?? "en";
}

export function htmlLang(locale: Locale): string {
  return locale;
}

export function isCjk(locale: Locale): boolean {
  return locale === "zh-Hans" || locale === "zh-Hant" || locale === "ja";
}

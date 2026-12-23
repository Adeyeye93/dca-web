import { hasLocale } from "next-intl";
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es", "pt", "ar"],
  defaultLocale: "en",
  // English keeps today's addresses (/dashboard); the other languages get a
  // prefix (/fr/dashboard). Old links keep working, and each language has
  // its own shareable, indexable address.
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];

/** The URL's language as a supported locale. The layout already 404s anything else. */
export function asLocale(value: string): Locale {
  return hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

/** Arabic reads right to left; the others left to right. */
export function directionOf(locale: string): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Each language's name in that language, for the language menu. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  pt: "Português",
  ar: "العربية",
};

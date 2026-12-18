import { currentLocale } from "@/i18n/runtime";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * "12 Dec 2026", or the raw value if it can't be read. A plain calendar date
 * ("2026-12-12", such as a date of death) is shown as that same day in every
 * timezone, rather than being read as UTC midnight and shifted.
 */
export function formatDate(iso: string): string {
  const dateOnly = DATE_ONLY.test(iso);
  const date = new Date(dateOnly ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString(currentLocale(), {
        year: "numeric",
        month: "short",
        day: "numeric",
        ...(dateOnly ? { timeZone: "UTC" } : {}),
      });
}

/** "12 Dec 2026, 14:05", or the raw value if it can't be read. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleString(currentLocale(), {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

"use client";

import { useId, useTransition } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, asLocale, routing } from "@/i18n/routing";

interface LocaleSwitcherProps {
  /**
   * Show the language code ("EN") instead of its name, for tight headers.
   * The select still lists every language by name and keeps its label.
   */
  compact?: boolean;
  className?: string;
}

/**
 * Picks the site's language. A native select, so it works the same with a
 * keyboard, a screen reader or a phone's picker. Switching keeps the visitor
 * on the same page, query string included; next-intl swaps the /fr, /es,
 * /pt or /ar prefix and remembers the choice in its locale cookie.
 */
export function LocaleSwitcher({ compact = false, className = "" }: LocaleSwitcherProps) {
  const t = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const id = useId();
  const [isPending, startTransition] = useTransition();

  const select = (
    <select
      id={id}
      value={locale}
      disabled={isPending}
      onChange={(event) => {
        const next = asLocale(event.target.value);
        startTransition(() => {
          router.replace(`${pathname}${window.location.search}`, { locale: next });
        });
      }}
      className={
        compact
          ? // Invisible, but stretched over the code and icons so a click or
            // tap anywhere on the box opens the picker.
            "absolute inset-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-wait"
          : "h-9 cursor-pointer appearance-none rounded-[4px] border border-line bg-white ps-8 pe-7 text-sm leading-[1.5] text-ink hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-60"
      }
    >
      {routing.locales.map((code) => (
        <option key={code} value={code} lang={code}>
          {LOCALE_NAMES[code]}
        </option>
      ))}
    </select>
  );

  const label = (
    <label htmlFor={id} className="sr-only">
      {t("language")}
    </label>
  );

  if (compact) {
    return (
      <div
        className={`relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] border border-line bg-white ps-2.5 pe-2 text-sm font-medium leading-[1.5] text-ink hover:bg-wash has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-ink ${className}`}
      >
        {label}
        <Globe size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
        <span aria-hidden="true" className="uppercase">
          {locale}
        </span>
        <ChevronDown size={14} aria-hidden="true" className="text-muted" />
        {select}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex shrink-0 items-center ${className}`}>
      {label}
      <Globe size={16} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute start-2.5 text-muted" />
      {select}
      <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute end-2.5 text-muted" />
    </div>
  );
}

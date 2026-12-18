"use client";

import { useLocale, useTranslations } from "next-intl";
import { setI18nRuntime } from "./runtime";

/**
 * Hands the current language and its fallback error messages to code
 * outside React. Rendered before the rest of the page, so it's set before
 * any child's first API call.
 */
export function I18nBridge() {
  const locale = useLocale();
  const t = useTranslations("Errors");
  setI18nRuntime({ locale, errors: { network: t("network"), generic: t("generic"), checkForm: t("checkForm") } });
  return null;
}
